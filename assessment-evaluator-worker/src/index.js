/**
 * Rohil NextGen – Cloudflare Worker Assessment Evaluator
 *
 * Security invariants:
 * - Verifies Firebase ID token (RS256, JWKS cert cache, aud/iss/exp/iat/auth_time/sub) on every request.
 * - Never trusts UID, marks, score, percentage, or status supplied by client request body.
 * - Enforces owner-or-admin authorization inside the Worker before accessing or mutating Firestore.
 * - Uses Firestore REST transactions (`beginTransaction` -> `batchGet` -> `commit` / `rollback`)
 *   to guarantee idempotent, concurrency-safe evaluation updates.
 * - Never returns `correctIndex`, `questionKeys`, or credentials in responses or logs.
 */

import { verifyFirebaseIdToken, AuthVerificationError } from "./firebase-auth.js";
import { getGoogleAccessToken } from "./google-auth.js";
import {
  buildDocumentPath,
  beginTransaction,
  batchGetDocuments,
  commitEvaluationWrite,
  rollbackTransaction,
  FirestoreConflictError
} from "./firestore-client.js";
import {
  isAlreadyEvaluated,
  evaluateSubmittedAttempt,
  buildSafeEvaluationResponse
} from "./evaluator.js";

const MAX_BODY_BYTES = 4096;
const MAX_TRANSACTION_RETRIES = 2;
const ATTEMPT_ID_REGEX = /^[A-Za-z0-9_-]{4,128}$/;

// Bounded best-effort in-isolate rate limiter (compatible with 128 MB Cloudflare Free Plan isolate).
// Note: State is local to a single Worker isolate and is NOT globally reliable across distributed Cloudflare PoPs.
// For strict global rate limiting, configure Cloudflare WAF Rate Limiting Rules in front of a custom domain
// or use Cloudflare Rate Limiting bindings / Durable Objects.
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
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
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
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

async function readBoundedJsonBody(request) {
  const lenHeader = request.headers.get("content-length");
  if (lenHeader && Number(lenHeader) > MAX_BODY_BYTES) {
    return { error: { status: 413, message: "Request payload exceeds maximum allowed size." } };
  }

  let text;
  try {
    text = await request.text();
  } catch {
    return { error: { status: 400, message: "Unable to read request body." } };
  }

  const byteLen = new TextEncoder().encode(text).length;
  if (byteLen > MAX_BODY_BYTES) {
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

  const attemptId = typeof parsed.attemptId === "string" ? parsed.attemptId.trim() : "";
  if (!ATTEMPT_ID_REGEX.test(attemptId)) {
    return { error: { status: 400, message: "Missing or invalid attemptId." } };
  }

  return { attemptId };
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
      if (!uniqueIds.length) {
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
      const fetchedDocs = await batchGetDocuments(
        projectId,
        databaseId,
        [...questionPaths, ...keyPaths],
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

      const evaluation = evaluateSubmittedAttempt(attemptData, keyDocsById, questionDocsById, {
        requireQuestionDoc: true
      });

      if (evaluation.totalQuestions === 0 || evaluation.maxScore <= 0) {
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

      await commitEvaluationWrite(
        projectId,
        databaseId,
        transaction,
        attemptPath,
        attemptSnap.updateTime,
        evaluation,
        accessToken,
        fetchFn
      );
      committed = true;

      return {
        status: 200,
        body: buildSafeEvaluationResponse(attemptId, evaluation, { alreadyEvaluated: false })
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
      if (url.pathname !== "/evaluate") {
        return jsonResponse({ ok: false, code: "NOT_FOUND", error: "Endpoint not found." }, 404, corsHeaders);
      }
      if (request.method !== "POST") {
        return jsonResponse({ ok: false, code: "METHOD_NOT_ALLOWED", error: "Use POST /evaluate." }, 405, corsHeaders);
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

      const rateKey = `uid:${verifiedUser.uid}`;
      const rateCheck = checkRateLimit(rateKey, nowMs);
      if (!rateCheck.allowed) {
        return jsonResponse(
          { ok: false, code: "RATE_LIMITED", error: "Too many evaluation requests. Please wait and retry." },
          429,
          { ...corsHeaders, "Retry-After": String(rateCheck.retryAfterSec) }
        );
      }

      const bodyResult = await readBoundedJsonBody(request);
      if (bodyResult.error) {
        return jsonResponse(
          { ok: false, code: "BAD_REQUEST", error: bodyResult.error.message },
          bodyResult.error.status,
          corsHeaders
        );
      }

      try {
        const accessToken = await getGoogleAccessToken(env?.FIREBASE_SERVICE_ACCOUNT_JSON, { fetchFn, nowMs });
        const result = await evaluateAttemptTransactionally({
          attemptId: bodyResult.attemptId,
          verifiedUser,
          projectId,
          databaseId,
          accessToken,
          fetchFn
        });
        return jsonResponse(result.body, result.status, corsHeaders);
      } catch (err) {
        const status = typeof err?.statusCode === "number" ? err.statusCode : 500;
        return jsonResponse(
          {
            ok: false,
            code: err?.code || "EVALUATION_ERROR",
            error: status === 409 ? err.message : "Unable to evaluate assessment attempt at this time."
          },
          status,
          corsHeaders
        );
      }
    }
  };
}

export default createWorkerHandler();
