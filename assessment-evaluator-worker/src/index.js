/**
 * Rohil NextGen – Cloudflare Worker Assessment Evaluator (MCQ + OnlineCompiler.io Coding)
 *
 * Security invariants:
 * - Verifies Firebase ID token (RS256, JWKS cert cache, aud/iss/exp/iat/auth_time/sub) on every request.
 * - Never trusts UID, marks, score, percentage, or status supplied by client request body.
 * - Enforces owner-or-admin authorization inside the Worker before accessing or mutating Firestore.
 * - Never keeps Firestore transactions open during external OnlineCompiler.io execution
 *   (Reservation Tx -> External Execution -> Result Finalization Tx).
 * - Never exposes `questionKeys`, `codingQuestionKeys`, hidden inputs/outputs, or secrets.
 */

import { verifyFirebaseIdToken, AuthVerificationError } from "./firebase-auth.js";
import { getGoogleAccessToken } from "./google-auth.js";
import {
  buildDocumentPath,
  beginTransaction,
  batchGetDocuments,
  commitEvaluationWrite,
  commitTransactionWrites,
  buildUpsertWriteOp,
  buildDeleteWriteOp,
  rollbackTransaction,
  FirestoreConflictError
} from "./firestore-client.js";
import {
  isAlreadyEvaluated,
  isMcqOnlyCourse,
  resolveQuestionMarks,
  parseSubmittedOption,
  evaluateSubmittedAttempt,
  computeCombinedAttemptMetrics,
  buildSafeEvaluationResponse
} from "./evaluator.js";
import {
  getAvailableCompilers,
  runCodeSync,
  runTestsJudge,
  validateSourceCodePayload,
  OnlineCompilerError
} from "./onlinecompiler-client.js";
import {
  buildCombinedTestCases,
  validateSelectedCompiler,
  scoreAndSanitizeTestResults
} from "./code-evaluator.js";

const MAX_EVALUATE_BODY_BYTES = 4096;
const MAX_CODE_BODY_BYTES = 160 * 1024; // Accommodates 100 KB source code + metadata
const MAX_TRANSACTION_RETRIES = 2;
const DOC_ID_REGEX = /^[A-Za-z0-9_-]{2,128}$/;
const RESERVATION_STALE_MS = 60_000;

// Bounded best-effort in-isolate rate limiter (compatible with 128 MB Cloudflare Free Plan isolate).
// Note: State is local to a single Worker isolate and is NOT globally reliable across distributed Cloudflare PoPs.
// For strict global rate limiting, configure Cloudflare WAF Rate Limiting Rules in front of a custom domain
// or use Cloudflare Rate Limiting bindings / Durable Objects.
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 40;
const MAX_RATE_KEYS = 500;
const rateBuckets = new Map();

export function resetWorkerRateLimitForTests() {
  rateBuckets.clear();
}

function checkRateLimit(bucketKey, nowMs = Date.now()) {
  const existing = rateBuckets.get(bucketKey);
  if (!existing || nowMs >= existing.resetAtMs) {
    if (rateBuckets.size >= MAX_RATE_KEYS) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey !== undefined) rateBuckets.delete(oldestKey);
    }
    rateBuckets.set(bucketKey, { count: 1, resetAtMs: nowMs + RATE_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= RATE_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAtMs - nowMs) / 1000))
    };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function parseAllowedOrigins(raw) {
  return String(raw || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildCorsHeaders(origin, allowedOrigins) {
  const headers = {
    Vary: "Origin",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function jsonResponse(payload, status, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders
    }
  });
}

async function readBoundedJsonObject(request, maxBytes) {
  const lenHeader = request.headers.get("content-length");
  if (lenHeader && Number(lenHeader) > maxBytes) {
    return { error: { status: 413, message: "Request payload exceeds maximum allowed size." } };
  }

  let text;
  try {
    text = await request.text();
  } catch {
    return { error: { status: 400, message: "Unable to read request body." } };
  }

  if (new TextEncoder().encode(text).length > maxBytes) {
    return { error: { status: 413, message: "Request payload exceeds maximum allowed size." } };
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { error: { status: 400, message: "Request body must be valid JSON." } };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { error: { status: 400, message: "Request body must be a JSON object." } };
  }

  return { data: parsed };
}

async function evaluateAttemptTransactionally({
  attemptId,
  verifiedUser,
  projectId,
  databaseId,
  accessToken,
  fetchFn
}) {
  const attemptPath = buildDocumentPath(projectId, databaseId, "assessmentAttempts", attemptId);

  for (let attemptNo = 0; attemptNo <= MAX_TRANSACTION_RETRIES; attemptNo++) {
    const transaction = await beginTransaction(projectId, databaseId, accessToken, fetchFn);
    let committed = false;

    try {
      const attemptDocs = await batchGetDocuments(
        projectId,
        databaseId,
        [attemptPath],
        transaction,
        accessToken,
        fetchFn
      );
      const attemptSnap = attemptDocs.get(attemptPath);
      if (!attemptSnap || !attemptSnap.data) {
        await rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn);
        return { status: 404, body: { ok: false, code: "ATTEMPT_NOT_FOUND", error: "Assessment attempt not found." } };
      }

      const attemptData = attemptSnap.data;
      const isOwner = attemptData.studentUid === verifiedUser.uid;
      if (!isOwner && !verifiedUser.isAdmin) {
        await rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn);
        return {
          status: 403,
          body: { ok: false, code: "FORBIDDEN", error: "You are not authorized to evaluate this attempt." }
        };
      }

      if (isAlreadyEvaluated(attemptData)) {
        await rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn);
        return {
          status: 200,
          body: buildSafeEvaluationResponse(attemptId, attemptData, { alreadyEvaluated: true })
        };
      }

      if (attemptData.status !== "submitted") {
        await rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn);
        return {
          status: 409,
          body: {
            ok: false,
            code: "INVALID_ATTEMPT_STATUS",
            error: `Attempt status "${attemptData.status}" cannot be evaluated.`
          }
        };
      }

      const rawIds = Array.isArray(attemptData.questionIds) ? attemptData.questionIds : [];
      const uniqueIds = [...new Set(rawIds.map((q) => String(q || "").trim()).filter(Boolean))];
      const rawCodingIds = isMcqOnlyCourse(attemptData.courseId)
        ? []
        : Array.isArray(attemptData.codingQuestionIds)
          ? attemptData.codingQuestionIds
          : [];
      const uniqueCodingIds = [...new Set(rawCodingIds.map((q) => String(q || "").trim()).filter(Boolean))];

      if (!uniqueIds.length && !uniqueCodingIds.length) {
        await rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn);
        return {
          status: 422,
          body: {
            ok: false,
            code: "NO_QUESTION_IDS",
            error: "Cannot evaluate attempt without question IDs. Attempt remains Pending Evaluation."
          }
        };
      }

      const questionPaths = uniqueIds.map((qId) => buildDocumentPath(projectId, databaseId, "questions", qId));
      const keyPaths = uniqueIds.map((qId) => buildDocumentPath(projectId, databaseId, "questionKeys", qId));
      const codingQPaths = uniqueCodingIds.map((cqId) => buildDocumentPath(projectId, databaseId, "codingQuestions", cqId));
      const codingSubPaths = uniqueCodingIds.map((cqId) =>
        buildDocumentPath(projectId, databaseId, "codingSubmissions", `${attemptId}_${cqId}`)
      );

      const allPaths = [...questionPaths, ...keyPaths, ...codingQPaths, ...codingSubPaths];
      const fetchedDocs = await batchGetDocuments(
        projectId,
        databaseId,
        allPaths,
        transaction,
        accessToken,
        fetchFn
      );

      const questionDocsById = new Map();
      const keyDocsById = new Map();
      for (let i = 0; i < uniqueIds.length; i++) {
        const qId = uniqueIds[i];
        const qSnap = fetchedDocs.get(questionPaths[i]);
        const kSnap = fetchedDocs.get(keyPaths[i]);
        if (qSnap?.data) questionDocsById.set(qId, qSnap.data);
        if (kSnap?.data) keyDocsById.set(qId, kSnap.data);
      }

      const codingQDocsById = new Map();
      const codingSubDocsById = new Map();
      for (let i = 0; i < uniqueCodingIds.length; i++) {
        const cqId = uniqueCodingIds[i];
        const cqSnap = fetchedDocs.get(codingQPaths[i]);
        const csSnap = fetchedDocs.get(codingSubPaths[i]);
        if (cqSnap?.data) codingQDocsById.set(cqId, cqSnap.data);
        if (csSnap?.data) codingSubDocsById.set(cqId, csSnap.data);
      }

      const mcqEval = uniqueIds.length
        ? evaluateSubmittedAttempt(attemptData, keyDocsById, questionDocsById, { requireQuestionDoc: true })
        : {
            status: "evaluated",
            totalQuestions: 0,
            answeredCount: 0,
            unansweredCount: 0,
            correctCount: 0,
            incorrectCount: 0,
            score: 0,
            maxScore: 0,
            percentage: 0,
            durationSeconds: typeof attemptData.durationSeconds === "number" ? Math.round(attemptData.durationSeconds) : 0,
            rejectedQuestionIds: []
          };

      if (uniqueIds.length > 0 && (mcqEval.totalQuestions === 0 || mcqEval.maxScore <= 0)) {
        await rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn);
        return {
          status: 422,
          body: {
            ok: false,
            code: "MISSING_QUESTION_KEYS",
            error: "Matching questions and questionKeys were not found for this attempt. Kept as Pending Evaluation."
          }
        };
      }

      const finalEval = computeCombinedAttemptMetrics(mcqEval, uniqueCodingIds, codingQDocsById, codingSubDocsById);

      if (finalEval.assessmentFormat === "mcq") {
        await commitEvaluationWrite(
          projectId,
          databaseId,
          transaction,
          attemptPath,
          attemptSnap.updateTime,
          finalEval,
          accessToken,
          fetchFn
        );
      } else {
        const fields = {
          status: "evaluated",
          assessmentFormat: "combined",
          score: finalEval.score,
          maxScore: finalEval.maxScore,
          percentage: finalEval.percentage,
          correctCount: finalEval.correctCount,
          incorrectCount: finalEval.incorrectCount,
          answeredCount: finalEval.answeredCount,
          unansweredCount: finalEval.unansweredCount,
          totalQuestions: finalEval.totalQuestions,
          durationSeconds: finalEval.durationSeconds,
          mcqScore: finalEval.mcqScore,
          mcqMaxScore: finalEval.mcqMaxScore,
          codingScore: finalEval.codingScore,
          codingMaxScore: finalEval.codingMaxScore,
          codingPassedCases: finalEval.codingPassedCases,
          codingTotalCases: finalEval.codingTotalCases,
          codingSubmittedCount: finalEval.codingSubmittedCount
        };
        const writeOp = buildUpsertWriteOp(attemptPath, fields, {
          expectedUpdateTime: attemptSnap.updateTime,
          serverTimeFields: ["evaluatedAt"]
        });
        await commitTransactionWrites(projectId, databaseId, transaction, [writeOp], accessToken, fetchFn);
      }
      committed = true;

      return {
        status: 200,
        body: buildSafeEvaluationResponse(attemptId, finalEval, { alreadyEvaluated: false })
      };
    } catch (err) {
      if (!committed) {
        await rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn);
      }
      if (err instanceof FirestoreConflictError && attemptNo < MAX_TRANSACTION_RETRIES) {
        continue;
      }
      throw err;
    }
  }

  return {
    status: 409,
    body: { ok: false, code: "TRANSACTION_CONFLICT", error: "Concurrent evaluation conflict. Please retry." }
  };
}

async function handleGetCompilers({ request, env, verifiedUser, projectId, databaseId, accessToken, fetchFn, nowMs, corsHeaders }) {
  const { items } = await getAvailableCompilers({
    apiKey: env?.ONLINECOMPILER_API_KEY,
    fetchFn,
    nowMs
  });

  const url = new URL(request.url);
  const questionId = (url.searchParams.get("questionId") || "").trim();
  if (!questionId) {
    return jsonResponse({ ok: true, compilers: items }, 200, corsHeaders);
  }
  if (!DOC_ID_REGEX.test(questionId)) {
    return jsonResponse({ ok: false, code: "BAD_REQUEST", error: "Invalid questionId." }, 400, corsHeaders);
  }

  const qPath = buildDocumentPath(projectId, databaseId, "codingQuestions", questionId);
  const docs = await batchGetDocuments(projectId, databaseId, [qPath], null, accessToken, fetchFn);
  const qSnap = docs.get(qPath);
  if (!qSnap?.data || (qSnap.data.isActive === false && !verifiedUser.isAdmin)) {
    return jsonResponse({ ok: false, code: "QUESTION_NOT_FOUND", error: "Coding question not found." }, 404, corsHeaders);
  }

  const allowed = Array.isArray(qSnap.data.allowedCompilers)
    ? qSnap.data.allowedCompilers.map((c) => String(c || "").trim()).filter(Boolean)
    : [];
  const filtered = allowed.length > 0 ? items.filter((c) => allowed.includes(c.id)) : items;
  return jsonResponse({ ok: true, compilers: filtered }, 200, corsHeaders);
}

async function handleRunCode({ body, env, verifiedUser, projectId, databaseId, accessToken, fetchFn, nowMs, corsHeaders }) {
  const codingQuestionId = typeof body.codingQuestionId === "string" ? body.codingQuestionId.trim() : "";
  const compilerId = typeof body.compiler === "string" ? body.compiler.trim() : "";
  const sourceCode = body.sourceCode;
  const hasCustomInput = typeof body.customInput === "string";

  if (!DOC_ID_REGEX.test(codingQuestionId)) {
    return jsonResponse({ ok: false, code: "BAD_REQUEST", error: "Valid codingQuestionId is required." }, 400, corsHeaders);
  }
  validateSourceCodePayload(sourceCode);

  const [{ byId }, docs] = await Promise.all([
    getAvailableCompilers({ apiKey: env?.ONLINECOMPILER_API_KEY, fetchFn, nowMs }),
    batchGetDocuments(
      projectId,
      databaseId,
      [buildDocumentPath(projectId, databaseId, "codingQuestions", codingQuestionId)],
      null,
      accessToken,
      fetchFn
    )
  ]);

  const qPath = buildDocumentPath(projectId, databaseId, "codingQuestions", codingQuestionId);
  const qSnap = docs.get(qPath);
  if (!qSnap?.data || (qSnap.data.isActive === false && !verifiedUser.isAdmin)) {
    return jsonResponse({ ok: false, code: "QUESTION_NOT_FOUND", error: "Coding question not found." }, 404, corsHeaders);
  }

  const langCheck = validateSelectedCompiler(compilerId, byId, qSnap.data);
  if (!langCheck.valid) {
    return jsonResponse({ ok: false, code: "INVALID_COMPILER", error: langCheck.error }, 400, corsHeaders);
  }

  if (hasCustomInput) {
    const runResult = await runCodeSync({
      compiler: langCheck.compiler.id,
      code: sourceCode,
      input: body.customInput,
      apiKey: env?.ONLINECOMPILER_API_KEY,
      fetchFn,
      nowMs
    });
    return jsonResponse(
      {
        ok: true,
        mode: "custom",
        compiler: langCheck.compiler.id,
        result: runResult
      },
      200,
      corsHeaders
    );
  }

  const { tests } = buildCombinedTestCases(qSnap.data, null, { includeHidden: false });
  if (!tests.length) {
    const runResult = await runCodeSync({
      compiler: langCheck.compiler.id,
      code: sourceCode,
      input: String(qSnap.data.sampleInput || ""),
      apiKey: env?.ONLINECOMPILER_API_KEY,
      fetchFn,
      nowMs
    });
    return jsonResponse({ ok: true, mode: "sample", compiler: langCheck.compiler.id, result: runResult }, 200, corsHeaders);
  }

  const providerResp = await runTestsJudge({
    compiler: langCheck.compiler.id,
    code: sourceCode,
    tests,
    apiKey: env?.ONLINECOMPILER_API_KEY,
    fetchFn,
    nowMs
  });
  const sanitized = scoreAndSanitizeTestResults(providerResp, tests, qSnap.data.marks || 10);

  return jsonResponse(
    {
      ok: true,
      mode: "sample",
      compiler: langCheck.compiler.id,
      result: {
        status: sanitized.status,
        passedCount: sanitized.passedCount,
        totalCases: sanitized.totalCases,
        executionTimeSec: sanitized.executionTimeSec,
        memoryKb: sanitized.memoryKb,
        compileOutput: sanitized.compileOutput,
        stderr: sanitized.stderr,
        sampleResults: sanitized.sampleResults
      }
    },
    200,
    corsHeaders
  );
}

async function releaseSubmissionReservation({ projectId, databaseId, subPath, accessToken, fetchFn }) {
  try {
    const tx = await beginTransaction(projectId, databaseId, accessToken, fetchFn);
    await commitTransactionWrites(projectId, databaseId, tx, [buildDeleteWriteOp(subPath)], accessToken, fetchFn);
  } catch {
    // Best-effort cleanup
  }
}

async function handleSubmitCode({ body, env, verifiedUser, projectId, databaseId, accessToken, fetchFn, nowMs, corsHeaders }) {
  const attemptId = typeof body.attemptId === "string" ? body.attemptId.trim() : "";
  const codingQuestionId = typeof body.codingQuestionId === "string" ? body.codingQuestionId.trim() : "";
  const compilerId = typeof body.compiler === "string" ? body.compiler.trim() : "";
  const sourceCode = body.sourceCode;

  if (!DOC_ID_REGEX.test(attemptId) || !DOC_ID_REGEX.test(codingQuestionId)) {
    return jsonResponse({ ok: false, code: "BAD_REQUEST", error: "Valid attemptId and codingQuestionId are required." }, 400, corsHeaders);
  }
  validateSourceCodePayload(sourceCode);

  const { byId } = await getAvailableCompilers({ apiKey: env?.ONLINECOMPILER_API_KEY, fetchFn, nowMs });

  const attemptPath = buildDocumentPath(projectId, databaseId, "assessmentAttempts", attemptId);
  const codingQPath = buildDocumentPath(projectId, databaseId, "codingQuestions", codingQuestionId);
  const codingKeyPath = buildDocumentPath(projectId, databaseId, "codingQuestionKeys", codingQuestionId);
  const subDocId = `${attemptId}_${codingQuestionId}`;
  const subPath = buildDocumentPath(projectId, databaseId, "codingSubmissions", subDocId);

  // PHASE 1: Short Firestore Reservation Transaction (closes BEFORE calling OnlineCompiler.io)
  let reservedQuestionDoc;
  let reservedKeyDoc;
  let reservedCompiler;
  let assignedCodingIds = [];
  let attemptOwnerUid = "";

  for (let retry = 0; retry <= MAX_TRANSACTION_RETRIES; retry++) {
    const tx = await beginTransaction(projectId, databaseId, accessToken, fetchFn);
    let committed = false;
    try {
      const snaps = await batchGetDocuments(
        projectId,
        databaseId,
        [attemptPath, codingQPath, codingKeyPath, subPath],
        tx,
        accessToken,
        fetchFn
      );
      const attemptSnap = snaps.get(attemptPath);
      if (!attemptSnap?.data) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "ATTEMPT_NOT_FOUND", error: "Assessment attempt not found." }, 404, corsHeaders);
      }

      const attemptData = attemptSnap.data;
      if (attemptData.studentUid !== verifiedUser.uid && !verifiedUser.isAdmin) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "FORBIDDEN", error: "You cannot submit code for another student's attempt." }, 403, corsHeaders);
      }
      if (isAlreadyEvaluated(attemptData)) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "ASSESSMENT_FINALIZED", error: "Assessment is already finalized." }, 409, corsHeaders);
      }
      if (isMcqOnlyCourse(attemptData.courseId)) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "MCQ_ONLY_COURSE", error: "This course uses an MCQ-only assessment format." }, 400, corsHeaders);
      }

      assignedCodingIds = Array.isArray(attemptData.codingQuestionIds) ? attemptData.codingQuestionIds.map(String) : [];
      if (!assignedCodingIds.includes(codingQuestionId)) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "QUESTION_NOT_ASSIGNED", error: "Coding question does not belong to this assessment attempt." }, 403, corsHeaders);
      }

      const qSnap = snaps.get(codingQPath);
      const kSnap = snaps.get(codingKeyPath);
      if (!qSnap?.data || !kSnap?.data) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "MISSING_QUESTION_KEYS", error: "Coding question or hidden test cases not configured." }, 422, corsHeaders);
      }
      if (
        String(qSnap.data.courseId || "") !== String(attemptData.courseId || "") ||
        String(qSnap.data.level || "").toLowerCase() !== String(attemptData.level || "").toLowerCase()
      ) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "COURSE_LEVEL_MISMATCH", error: "Coding question does not match attempt course or level." }, 403, corsHeaders);
      }

      const langCheck = validateSelectedCompiler(compilerId, byId, qSnap.data);
      if (!langCheck.valid) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "INVALID_COMPILER", error: langCheck.error }, 400, corsHeaders);
      }

      const existingSub = snaps.get(subPath);
      let staleUpdateTime = null;
      if (existingSub?.data) {
        if (existingSub.data.status !== "evaluating" || existingSub.data.evaluatedAt) {
          await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
          return jsonResponse({ ok: false, code: "DUPLICATE_SUBMISSION", error: "This coding question has already been submitted." }, 409, corsHeaders);
        }
        const reservedAtMs = existingSub.data.reservedAt ? Date.parse(existingSub.data.reservedAt) : 0;
        if (reservedAtMs && nowMs - reservedAtMs < RESERVATION_STALE_MS) {
          await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
          return jsonResponse({ ok: false, code: "SUBMISSION_IN_PROGRESS", error: "Code evaluation is already running for this question." }, 409, corsHeaders);
        }
        staleUpdateTime = existingSub.updateTime;
      }

      const reserveOp = buildUpsertWriteOp(
        subPath,
        {
          attemptId,
          studentUid: attemptData.studentUid,
          codingQuestionId,
          courseId: attemptData.courseId,
          level: attemptData.level,
          languageId: langCheck.compiler.id,
          languageName: langCheck.compiler.name,
          status: "evaluating"
        },
        staleUpdateTime
          ? { expectedUpdateTime: staleUpdateTime, serverTimeFields: ["reservedAt"] }
          : { requireMissing: true, serverTimeFields: ["reservedAt"] }
      );
      await commitTransactionWrites(projectId, databaseId, tx, [reserveOp], accessToken, fetchFn);
      committed = true;

      reservedQuestionDoc = qSnap.data;
      reservedKeyDoc = kSnap.data;
      reservedCompiler = langCheck.compiler;
      attemptOwnerUid = attemptData.studentUid;
      break;
    } catch (err) {
      if (!committed) await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
      if (err instanceof FirestoreConflictError && retry < MAX_TRANSACTION_RETRIES) continue;
      throw err;
    }
  }

  // PHASE 2: External OnlineCompiler.io Execution (NO open Firestore transaction!)
  const { tests } = buildCombinedTestCases(reservedQuestionDoc, reservedKeyDoc, { includeHidden: true });
  if (!tests.length) {
    await releaseSubmissionReservation({ projectId, databaseId, subPath, accessToken, fetchFn });
    return jsonResponse({ ok: false, code: "NO_TESTS", error: "No test cases configured for this coding question." }, 422, corsHeaders);
  }

  let providerResp;
  try {
    providerResp = await runTestsJudge({
      compiler: reservedCompiler.id,
      code: sourceCode,
      tests,
      apiKey: env?.ONLINECOMPILER_API_KEY,
      fetchFn,
      nowMs
    });
  } catch (execErr) {
    await releaseSubmissionReservation({ projectId, databaseId, subPath, accessToken, fetchFn });
    throw execErr;
  }

  const codingResult = scoreAndSanitizeTestResults(providerResp, tests, reservedQuestionDoc.marks || 10);

  // PHASE 3: Short Result-Finalization Transaction
  for (let retry = 0; retry <= MAX_TRANSACTION_RETRIES; retry++) {
    const tx = await beginTransaction(projectId, databaseId, accessToken, fetchFn);
    let committed = false;
    try {
      const uniqueCodingIds = [...new Set(assignedCodingIds.filter(Boolean))];
      const otherQPaths = uniqueCodingIds.map((id) => buildDocumentPath(projectId, databaseId, "codingQuestions", id));
      const otherSubPaths = uniqueCodingIds.map((id) => buildDocumentPath(projectId, databaseId, "codingSubmissions", `${attemptId}_${id}`));

      const snaps = await batchGetDocuments(
        projectId,
        databaseId,
        [attemptPath, subPath, ...otherQPaths, ...otherSubPaths],
        tx,
        accessToken,
        fetchFn
      );
      const attemptSnap = snaps.get(attemptPath);
      const currentSubSnap = snaps.get(subPath);
      if (!attemptSnap?.data) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "ATTEMPT_NOT_FOUND", error: "Assessment attempt no longer exists." }, 404, corsHeaders);
      }
      if (isAlreadyEvaluated(attemptSnap.data)) {
        await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
        return jsonResponse({ ok: false, code: "ASSESSMENT_FINALIZED", error: "Assessment was finalized before coding result completed." }, 409, corsHeaders);
      }

      const submissionFields = {
        attemptId,
        studentUid: attemptOwnerUid,
        codingQuestionId,
        courseId: attemptSnap.data.courseId,
        level: attemptSnap.data.level,
        languageId: reservedCompiler.id,
        languageName: reservedCompiler.name,
        sourceCode,
        passedCount: codingResult.passedCount,
        totalCases: codingResult.totalCases,
        failedCount: codingResult.failedCount,
        hiddenPassedCount: codingResult.hiddenPassedCount,
        hiddenTotalCount: codingResult.hiddenTotalCount,
        score: codingResult.score,
        maxScore: codingResult.maxScore,
        status: codingResult.status,
        executionTimeSec: codingResult.executionTimeSec,
        memoryKb: codingResult.memoryKb,
        compileOutput: codingResult.compileOutput,
        stderr: codingResult.stderr,
        sampleResults: codingResult.sampleResults
      };

      const qDocsById = new Map();
      const subDocsById = new Map();
      for (let i = 0; i < uniqueCodingIds.length; i++) {
        const id = uniqueCodingIds[i];
        const qData = snaps.get(otherQPaths[i])?.data;
        if (qData) qDocsById.set(id, qData);
        if (id === codingQuestionId) {
          subDocsById.set(id, submissionFields);
        } else {
          const sData = snaps.get(otherSubPaths[i])?.data;
          if (sData) subDocsById.set(id, sData);
        }
      }

      const totals = computeCombinedAttemptMetrics(
        { score: 0, maxScore: 0 },
        uniqueCodingIds,
        qDocsById,
        subDocsById
      );

      const writes = [
        buildUpsertWriteOp(subPath, submissionFields, {
          expectedUpdateTime: currentSubSnap?.updateTime || null,
          serverTimeFields: ["submittedAt", "evaluatedAt"]
        }),
        buildUpsertWriteOp(
          attemptPath,
          {
            codingScore: totals.codingScore,
            codingMaxScore: totals.codingMaxScore,
            codingPassedCases: totals.codingPassedCases,
            codingTotalCases: totals.codingTotalCases,
            codingSubmittedCount: totals.codingSubmittedCount
          },
          { expectedUpdateTime: attemptSnap.updateTime }
        )
      ];

      await commitTransactionWrites(projectId, databaseId, tx, writes, accessToken, fetchFn);
      committed = true;

      return jsonResponse(
        {
          ok: true,
          attemptId,
          codingQuestionId,
          submission: {
            codingQuestionId,
            languageId: reservedCompiler.id,
            languageName: reservedCompiler.name,
            status: codingResult.status,
            passedCount: codingResult.passedCount,
            totalCases: codingResult.totalCases,
            failedCount: codingResult.failedCount,
            hiddenPassedCount: codingResult.hiddenPassedCount,
            hiddenTotalCount: codingResult.hiddenTotalCount,
            score: codingResult.score,
            maxScore: codingResult.maxScore,
            executionTimeSec: codingResult.executionTimeSec,
            memoryKb: codingResult.memoryKb,
            compileOutput: codingResult.compileOutput,
            stderr: codingResult.stderr,
            sampleResults: codingResult.sampleResults
          },
          codingTotals: {
            codingScore: totals.codingScore,
            codingMaxScore: totals.codingMaxScore,
            codingPassedCases: totals.codingPassedCases,
            codingTotalCases: totals.codingTotalCases,
            codingSubmittedCount: totals.codingSubmittedCount
          }
        },
        200,
        corsHeaders
      );
    } catch (err) {
      if (!committed) await rollbackTransaction(projectId, databaseId, tx, accessToken, fetchFn);
      if (err instanceof FirestoreConflictError && retry < MAX_TRANSACTION_RETRIES) continue;
      throw err;
    }
  }

  return jsonResponse({ ok: false, code: "TRANSACTION_CONFLICT", error: "Concurrent score update conflict. Please retry." }, 409, corsHeaders);
}

/**
 * Post-submission Answer Review endpoint (`GET /review?attemptId=...`).
 * Enforces:
 * - Authenticated owner or admin only.
 * - Attempt must already be evaluated (`isAlreadyEvaluated(attemptData)`), never exposing keys pre-submission.
 * - Keeps `hiddenCases` private (never leaks hidden test inputs or expected outputs).
 */
async function handleGetAttemptReview({
  request,
  verifiedUser,
  projectId,
  databaseId,
  accessToken,
  fetchFn,
  corsHeaders
}) {
  const url = new URL(request.url);
  const attemptId = (url.searchParams.get("attemptId") || "").trim();
  if (!DOC_ID_REGEX.test(attemptId)) {
    return jsonResponse({ ok: false, code: "BAD_REQUEST", error: "Missing or invalid attemptId." }, 400, corsHeaders);
  }

  const attemptPath = buildDocumentPath(projectId, databaseId, "assessmentAttempts", attemptId);
  const initialDocs = await batchGetDocuments(projectId, databaseId, [attemptPath], null, accessToken, fetchFn);
  const attemptSnap = initialDocs.get(attemptPath);
  if (!attemptSnap?.data) {
    return jsonResponse({ ok: false, code: "ATTEMPT_NOT_FOUND", error: "Assessment attempt not found." }, 404, corsHeaders);
  }

  const attemptData = attemptSnap.data;
  const isOwner = attemptData.studentUid === verifiedUser.uid;
  if (!isOwner && !verifiedUser.isAdmin) {
    return jsonResponse({ ok: false, code: "FORBIDDEN", error: "You are not authorized to review this attempt." }, 403, corsHeaders);
  }

  if (!isAlreadyEvaluated(attemptData)) {
    return jsonResponse(
      {
        ok: false,
        code: "ATTEMPT_NOT_EVALUATED",
        error: "Answer review unlocks only after your assessment is submitted and evaluated."
      },
      409,
      corsHeaders
    );
  }

  const uniqueIds = [...new Set((Array.isArray(attemptData.questionIds) ? attemptData.questionIds : []).map((q) => String(q || "").trim()).filter(Boolean))];
  const uniqueCodingIds = isMcqOnlyCourse(attemptData.courseId)
    ? []
    : [...new Set((Array.isArray(attemptData.codingQuestionIds) ? attemptData.codingQuestionIds : []).map((q) => String(q || "").trim()).filter(Boolean))];

  const questionPaths = uniqueIds.map((qId) => buildDocumentPath(projectId, databaseId, "questions", qId));
  const keyPaths = uniqueIds.map((qId) => buildDocumentPath(projectId, databaseId, "questionKeys", qId));
  const codingQPaths = uniqueCodingIds.map((cqId) => buildDocumentPath(projectId, databaseId, "codingQuestions", cqId));
  const codingKeyPaths = uniqueCodingIds.map((cqId) => buildDocumentPath(projectId, databaseId, "codingQuestionKeys", cqId));
  const codingSubPaths = uniqueCodingIds.map((cqId) => buildDocumentPath(projectId, databaseId, "codingSubmissions", `${attemptId}_${cqId}`));

  const reviewPaths = [...questionPaths, ...keyPaths, ...codingQPaths, ...codingKeyPaths, ...codingSubPaths];
  const docs = reviewPaths.length > 0
    ? await batchGetDocuments(projectId, databaseId, reviewPaths, null, accessToken, fetchFn)
    : new Map();

  const answersMap =
    attemptData.answers && typeof attemptData.answers === "object" && !Array.isArray(attemptData.answers)
      ? attemptData.answers
      : {};

  const mcqReview = uniqueIds.map((qId, idx) => {
    const qSnap = docs.get(questionPaths[idx]);
    const kSnap = docs.get(keyPaths[idx]);
    const qDoc = qSnap?.data || {};
    const kDoc = kSnap?.data || {};
    const options = Array.isArray(qDoc.options) ? qDoc.options.slice(0, 4).map(String) : [];
    const parsedAns = parseSubmittedOption(Object.prototype.hasOwnProperty.call(answersMap, qId) ? answersMap[qId] : undefined);
    const selectedIndex = typeof parsedAns === "number" ? parsedAns : parsedAns === "invalid" ? -1 : null;
    const rawCorrect = Number(kDoc.correctIndex);
    const correctIndex = Number.isInteger(rawCorrect) && rawCorrect >= 0 && rawCorrect <= 3 ? rawCorrect : null;
    const marks = resolveQuestionMarks(qDoc, kDoc);

    let status = "unanswered";
    if (selectedIndex === null) {
      status = "unanswered";
    } else if (correctIndex !== null && selectedIndex === correctIndex) {
      status = "correct";
    } else {
      status = "incorrect";
    }

    return {
      questionId: qId,
      questionNumber: typeof qDoc.questionNumber === "number" ? qDoc.questionNumber : idx + 1,
      questionText: String(qDoc.questionText || `Question ${idx + 1}`),
      options,
      selectedIndex,
      correctIndex,
      status,
      marks,
      earnedMarks: status === "correct" ? marks : 0,
      explanation: typeof kDoc.explanation === "string" ? kDoc.explanation.trim() : ""
    };
  });

  const codingReview = uniqueCodingIds.map((cqId, idx) => {
    const cqDoc = docs.get(codingQPaths[idx])?.data || {};
    const ckDoc = docs.get(codingKeyPaths[idx])?.data || {};
    const subDoc = docs.get(codingSubPaths[idx])?.data || null;

    const sampleCases = Array.isArray(cqDoc.sampleCases)
      ? cqDoc.sampleCases.map((tc) => ({
          input: String(tc?.input ?? ""),
          expectedOutput: String(tc?.expectedOutput ?? tc?.expected_output ?? "")
        }))
      : [];

    const maxScore = typeof cqDoc.marks === "number" && cqDoc.marks > 0 ? cqDoc.marks : 10;
    const score = typeof subDoc?.score === "number" ? subDoc.score : 0;
    const passedCount = typeof subDoc?.passedCount === "number" ? subDoc.passedCount : 0;
    const totalCases = typeof subDoc?.totalCases === "number" ? subDoc.totalCases : 0;
    const failedCount = typeof subDoc?.failedCount === "number" ? subDoc.failedCount : Math.max(0, totalCases - passedCount);
    const hiddenPassedCount = typeof subDoc?.hiddenPassedCount === "number" ? subDoc.hiddenPassedCount : 0;
    const hiddenTotalCount = typeof subDoc?.hiddenTotalCount === "number" ? subDoc.hiddenTotalCount : 0;

    let reviewStatus = "unanswered";
    if (subDoc && subDoc.status && subDoc.status !== "evaluating") {
      reviewStatus =
        subDoc.status === "Accepted" || (totalCases > 0 && passedCount === totalCases)
          ? "correct"
          : "incorrect";
    }

    return {
      codingQuestionId: cqId,
      questionNumber: typeof cqDoc.questionNumber === "number" ? cqDoc.questionNumber : idx + 1,
      title: String(cqDoc.title || `Coding Question ${idx + 1}`),
      description: String(cqDoc.description || ""),
      inputFormat: String(cqDoc.inputFormat || ""),
      outputFormat: String(cqDoc.outputFormat || ""),
      constraints: String(cqDoc.constraints || ""),
      sampleCases,
      expectedOutput: sampleCases[0]?.expectedOutput || "",
      submittedCode: subDoc ? String(subDoc.sourceCode || "") : "",
      languageId: subDoc ? String(subDoc.languageId || "") : "",
      languageName: subDoc ? String(subDoc.languageName || subDoc.languageId || "") : "",
      evaluationStatus: subDoc ? String(subDoc.status || "Submitted") : "Not Submitted",
      reviewStatus,
      passedCount,
      failedCount,
      totalCases,
      hiddenPassedCount,
      hiddenTotalCount,
      score,
      maxScore,
      executionTimeSec: typeof subDoc?.executionTimeSec === "number" ? subDoc.executionTimeSec : null,
      memoryKb: typeof subDoc?.memoryKb === "number" ? subDoc.memoryKb : null,
      compileOutput: subDoc ? String(subDoc.compileOutput || "") : "",
      stderr: subDoc ? String(subDoc.stderr || "") : "",
      sampleResults: Array.isArray(subDoc?.sampleResults) ? subDoc.sampleResults : [],
      sampleSolution: String(ckDoc.sampleSolution ?? ckDoc.referenceSolution ?? "").trim(),
      solutionExplanation: String(ckDoc.solutionExplanation ?? ckDoc.explanation ?? "").trim()
    };
  });

  const safeEvalSummary = buildSafeEvaluationResponse(attemptId, attemptData, { alreadyEvaluated: true }).evaluation;
  return jsonResponse(
    {
      ok: true,
      attemptId,
      attempt: {
        ...safeEvalSummary,
        attemptId,
        courseId: String(attemptData.courseId || ""),
        courseTitle: String(attemptData.courseTitle || ""),
        level: String(attemptData.level || ""),
        codingQuestionIds: uniqueCodingIds
      },
      mcqReview,
      codingReview
    },
    200,
    corsHeaders
  );
}

export function createWorkerHandler({ fetchFn = fetch, nowFn = () => Date.now() } = {}) {
  return {
    async fetch(request, env) {
      const origin = request.headers.get("origin");
      const allowedOrigins = parseAllowedOrigins(env?.ALLOWED_ORIGINS);
      const corsHeaders = buildCorsHeaders(origin, allowedOrigins);

      if (origin && !allowedOrigins.includes(origin)) {
        return jsonResponse(
          { ok: false, code: "ORIGIN_FORBIDDEN", error: "Origin not permitted." },
          403,
          { Vary: "Origin", "Cache-Control": "no-store" }
        );
      }

      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      const url = new URL(request.url);
      const pathname = url.pathname;
      const supportedPaths = new Set(["/evaluate", "/review", "/code/compilers", "/code/run", "/code/submit"]);
      if (!supportedPaths.has(pathname)) {
        return jsonResponse({ ok: false, code: "NOT_FOUND", error: "Endpoint not found." }, 404, corsHeaders);
      }

      const expectedMethod = (pathname === "/code/compilers" || pathname === "/review") ? "GET" : "POST";
      if (request.method !== expectedMethod) {
        return jsonResponse({ ok: false, code: "METHOD_NOT_ALLOWED", error: `Use ${expectedMethod} ${pathname}.` }, 405, corsHeaders);
      }

      const authHeader = request.headers.get("authorization") || "";
      const bearerMatch = authHeader.match(/^Bearer\s+(\S+)$/i);
      if (!bearerMatch) {
        return jsonResponse(
          { ok: false, code: "MISSING_AUTH", error: "Authorization: Bearer <Firebase_ID_Token> is required." },
          401,
          corsHeaders
        );
      }

      const nowMs = nowFn();
      const projectId = env?.FIREBASE_PROJECT_ID || "rohil-nextgen-assessment";
      const databaseId = env?.FIRESTORE_DATABASE_ID || "(default)";

      let verifiedUser;
      try {
        verifiedUser = await verifyFirebaseIdToken(bearerMatch[1], { projectId, fetchFn, nowMs });
      } catch (authErr) {
        const status = authErr instanceof AuthVerificationError ? authErr.statusCode : 401;
        return jsonResponse(
          { ok: false, code: authErr?.code || "UNAUTHORIZED", error: authErr?.message || "Invalid ID token." },
          status,
          corsHeaders
        );
      }

      const rateCheck = checkRateLimit(`uid:${verifiedUser.uid}`, nowMs);
      if (!rateCheck.allowed) {
        return jsonResponse(
          { ok: false, code: "RATE_LIMITED", error: "Too many evaluation requests. Please wait and retry." },
          429,
          { ...corsHeaders, "Retry-After": String(rateCheck.retryAfterSec) }
        );
      }

      try {
        const accessToken = await getGoogleAccessToken(env?.FIREBASE_SERVICE_ACCOUNT_JSON, { fetchFn, nowMs });

        if (pathname === "/code/compilers") {
          return await handleGetCompilers({
            request,
            env,
            verifiedUser,
            projectId,
            databaseId,
            accessToken,
            fetchFn,
            nowMs,
            corsHeaders
          });
        }

        if (pathname === "/review") {
          return await handleGetAttemptReview({
            request,
            verifiedUser,
            projectId,
            databaseId,
            accessToken,
            fetchFn,
            corsHeaders
          });
        }

        const maxBytes = pathname === "/evaluate" ? MAX_EVALUATE_BODY_BYTES : MAX_CODE_BODY_BYTES;
        const bodyRes = await readBoundedJsonObject(request, maxBytes);
        if (bodyRes.error) {
          return jsonResponse({ ok: false, code: "BAD_REQUEST", error: bodyRes.error.message }, bodyRes.error.status, corsHeaders);
        }

        if (pathname === "/evaluate") {
          const attemptId = typeof bodyRes.data.attemptId === "string" ? bodyRes.data.attemptId.trim() : "";
          if (!DOC_ID_REGEX.test(attemptId)) {
            return jsonResponse({ ok: false, code: "BAD_REQUEST", error: "Missing or invalid attemptId." }, 400, corsHeaders);
          }
          const result = await evaluateAttemptTransactionally({
            attemptId,
            verifiedUser,
            projectId,
            databaseId,
            accessToken,
            fetchFn
          });
          return jsonResponse(result.body, result.status, corsHeaders);
        }

        if (pathname === "/code/run") {
          return await handleRunCode({
            body: bodyRes.data,
            env,
            verifiedUser,
            projectId,
            databaseId,
            accessToken,
            fetchFn,
            nowMs,
            corsHeaders
          });
        }

        if (pathname === "/code/submit") {
          return await handleSubmitCode({
            body: bodyRes.data,
            env,
            verifiedUser,
            projectId,
            databaseId,
            accessToken,
            fetchFn,
            nowMs,
            corsHeaders
          });
        }
      } catch (err) {
        if (err instanceof OnlineCompilerError) {
          const extraHeaders = err.retryAfterSec ? { ...corsHeaders, "Retry-After": String(err.retryAfterSec) } : corsHeaders;
          return jsonResponse(
            {
              ok: false,
              code: err.code,
              retryAfterSec: err.retryAfterSec,
              error: err.message
            },
            err.statusCode,
            extraHeaders
          );
        }
        const status = typeof err?.statusCode === "number" ? err.statusCode : 500;
        return jsonResponse(
          {
            ok: false,
            code: err?.code || "EVALUATION_ERROR",
            error: status === 409 ? err.message : "Unable to process assessment request at this time."
          },
          status,
          corsHeaders
        );
      }
    }
  };
}

export default createWorkerHandler();
