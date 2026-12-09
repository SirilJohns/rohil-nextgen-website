import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { createWorkerHandler, resetWorkerRateLimitForTests } from "../src/index.js";
import { resetFirebaseJwksCacheForTests } from "../src/firebase-auth.js";
import { resetGoogleAuthCacheForTests } from "../src/google-auth.js";
import { encodeFirestoreValue, decodeFirestoreFields } from "../src/firestore-client.js";
import { evaluateSubmittedAttempt } from "../src/evaluator.js";

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

const PROJECT_ID = "rohil-nextgen-assessment";
const DB_ID = "(default)";
const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const ORIGIN = "https://rohilnextgen.com";

function toB64Url(bufOrStr) {
  const bytes = typeof bufOrStr === "string" ? Buffer.from(bufOrStr, "utf8") : Buffer.from(bufOrStr);
  return bytes.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function arrayBufferToPem(pkcs8Buf) {
  const b64 = Buffer.from(pkcs8Buf).toString("base64");
  const lines = b64.match(/.{1,64}/g) || [];
  return `-----BEGIN PRIVATE KEY-----\n${lines.join("\n")}\n-----END PRIVATE KEY-----`;
}

// Generate ephemeral RS256 keypairs for Firebase ID Token signing & Google Service Account assertion
const fbKeyPair = await webcrypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const fbJwk = await webcrypto.subtle.exportKey("jwk", fbKeyPair.publicKey);
fbJwk.kid = "test-kid-1";
fbJwk.alg = "RS256";
fbJwk.use = "sig";

const saKeyPair = await webcrypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const saPrivatePem = arrayBufferToPem(await webcrypto.subtle.exportKey("pkcs8", saKeyPair.privateKey));

const SERVICE_ACCOUNT_SECRET = JSON.stringify({
  client_email: "assessment-evaluator@rohil-nextgen-assessment.iam.gserviceaccount.com",
  private_key: saPrivatePem,
  project_id: PROJECT_ID,
  token_uri: GOOGLE_TOKEN_URL
});

async function signFirebaseToken(overrides = {}) {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT", kid: "test-kid-1", ...overrides.header };
  const payload = {
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    auth_time: nowSec - 60,
    iat: nowSec - 30,
    exp: nowSec + 3600,
    sub: "stu-1",
    email: "student@example.com",
    ...overrides.payload
  };
  const input = `${toB64Url(JSON.stringify(header))}.${toB64Url(JSON.stringify(payload))}`;
  const sig = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", fbKeyPair.privateKey, Buffer.from(input, "utf8"));
  return `${input}.${toB64Url(sig)}`;
}

function makeMockFirestoreBackend(seedDocs) {
  const store = new Map();
  let versionCounter = 1;

  for (const [docPath, data] of Object.entries(seedDocs)) {
    store.set(docPath, {
      fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encodeFirestoreValue(v)])),
      updateTime: `2026-12-07T10:00:0${versionCounter++}.000000Z`
    });
  }

  let txSeq = 1;
  const activeTx = new Map();
  let jwksFetchCount = 0;
  let oauthFetchCount = 0;

  const fetchFn = async (url, init = {}) => {
    const urlStr = String(url);
    if (urlStr === JWKS_URL) {
      jwksFetchCount += 1;
      return new Response(JSON.stringify({ keys: [fbJwk] }), {
        status: 200,
        headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" }
      });
    }

    if (urlStr === GOOGLE_TOKEN_URL) {
      oauthFetchCount += 1;
      return new Response(JSON.stringify({ access_token: "ya29.mock-access-token", expires_in: 3600 }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (urlStr.endsWith(":beginTransaction")) {
      const txId = `tx-${txSeq++}`;
      activeTx.set(txId, { reads: new Map() });
      return new Response(JSON.stringify({ transaction: txId }), { status: 200 });
    }

    if (urlStr.endsWith(":batchGet")) {
      const reqBody = JSON.parse(init.body);
      const txState = activeTx.get(reqBody.transaction);
      const items = (reqBody.documents || []).map((docPath) => {
        const record = store.get(docPath);
        if (!record) return { missing: docPath };
        if (txState && !txState.reads.has(docPath)) {
          txState.reads.set(docPath, record.updateTime);
        }
        return {
          found: {
            name: docPath,
            fields: structuredClone(record.fields),
            updateTime: record.updateTime
          }
        };
      });
      return new Response(JSON.stringify(items), { status: 200 });
    }

    if (urlStr.endsWith(":commit")) {
      const reqBody = JSON.parse(init.body);
      const txState = activeTx.get(reqBody.transaction);
      activeTx.delete(reqBody.transaction);

      for (const write of reqBody.writes || []) {
        const docPath = write.update.name;
        const current = store.get(docPath);
        const expectedUpdateTime = write.currentDocument?.updateTime;
        const snapshotReadTime = txState?.reads.get(docPath);
        if (expectedUpdateTime && current?.updateTime !== expectedUpdateTime) {
          return new Response(JSON.stringify({ error: { status: "ABORTED" } }), { status: 409 });
        }
        if (snapshotReadTime && current?.updateTime !== snapshotReadTime) {
          return new Response(JSON.stringify({ error: { status: "ABORTED" } }), { status: 409 });
        }

        const nextFields = structuredClone(current?.fields || {});
        const mask = write.updateMask?.fieldPaths || Object.keys(write.update.fields || {});
        for (const f of mask) {
          nextFields[f] = write.update.fields[f];
        }
        for (const tr of write.updateTransforms || []) {
          if (tr.setToServerValue === "REQUEST_TIME") {
            nextFields[tr.fieldPath] = { timestampValue: new Date().toISOString() };
          }
        }
        store.set(docPath, {
          fields: nextFields,
          updateTime: `2026-12-07T10:01:${String(++versionCounter).padStart(2, "0")}.000000Z`
        });
      }
      return new Response(JSON.stringify({ commitResults: [{}] }), { status: 200 });
    }

    if (urlStr.endsWith(":rollback")) {
      const reqBody = JSON.parse(init.body);
      activeTx.delete(reqBody.transaction);
      return new Response("{}", { status: 200 });
    }

    return new Response("Not found", { status: 404 });
  };

  return {
    fetchFn,
    getDocData: (docPath) => decodeFirestoreFields(store.get(docPath)?.fields),
    getCounts: () => ({ jwksFetchCount, oauthFetchCount })
  };
}

function makeEnv() {
  return {
    FIREBASE_PROJECT_ID: PROJECT_ID,
    FIRESTORE_DATABASE_ID: DB_ID,
    ALLOWED_ORIGINS: ORIGIN,
    FIREBASE_SERVICE_ACCOUNT_JSON: SERVICE_ACCOUNT_SECRET
  };
}

function docName(col, id) {
  return `projects/${PROJECT_ID}/databases/${DB_ID}/documents/${col}/${id}`;
}

test("Worker evaluates valid student attempt, rejects tampered fields, enforces CORS/size, caches certs & token", async () => {
  resetFirebaseJwksCacheForTests();
  resetGoogleAuthCacheForTests();
  resetWorkerRateLimitForTests();

  const backend = makeMockFirestoreBackend({
    [docName("questions", "q1")]: { courseId: "java-full-stack-development", level: "basic", options: ["A", "B", "C", "D"], marks: 2 },
    [docName("questions", "q2")]: { courseId: "java-full-stack-development", level: "basic", options: ["A", "B", "C", "D"], marks: 3 },
    [docName("questions", "q3")]: { courseId: "java-full-stack-development", level: "basic", options: ["A", "B", "C", "D"], marks: 1 },
    [docName("questionKeys", "q1")]: { questionId: "q1", courseId: "java-full-stack-development", level: "basic", correctIndex: 1, marks: 2 },
    [docName("questionKeys", "q2")]: { questionId: "q2", courseId: "java-full-stack-development", level: "basic", correctIndex: 0, marks: 3 },
    [docName("questionKeys", "q3")]: { questionId: "q3", courseId: "java-full-stack-development", level: "basic", correctIndex: 2, marks: 1 },
    [docName("assessmentAttempts", "att-valid")]: {
      studentUid: "stu-1",
      studentName: "Asha",
      studentEmail: "asha@example.com",
      courseId: "java-full-stack-development",
      courseTitle: "Java Full Stack Development",
      level: "basic",
      questionIds: ["q1", "q2", "q3"],
      answers: { q1: 1, q2: 2 }, // q1=correct(2m), q2=wrong(3m), q3=unanswered(1m)
      durationSeconds: 140,
      status: "submitted",
      score: null,
      maxScore: 3
    }
  });

  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const token = await signFirebaseToken({ payload: { sub: "stu-1" } });

  const req = new Request("https://worker.example/evaluate", {
    method: "POST",
    headers: {
      Origin: ORIGIN,
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ attemptId: "att-valid", score: 999, uid: "hacker" })
  });

  const resp = await worker.fetch(req, makeEnv());
  assert.equal(resp.status, 200);
  assert.equal(resp.headers.get("Access-Control-Allow-Origin"), ORIGIN);

  const json = await resp.json();
  assert.equal(json.ok, true);
  assert.equal(json.alreadyEvaluated, false);
  assert.equal(json.evaluation.score, 2);
  assert.equal(json.evaluation.maxScore, 6);
  assert.equal(json.evaluation.percentage, 33.33);
  assert.equal(json.evaluation.correctCount, 1);
  assert.equal(json.evaluation.incorrectCount, 1);
  assert.equal(json.evaluation.unansweredCount, 1);
  assert.equal(JSON.stringify(json).includes("correctIndex"), false);

  const updatedDoc = backend.getDocData(docName("assessmentAttempts", "att-valid"));
  assert.equal(updatedDoc.status, "evaluated");
  assert.equal(updatedDoc.score, 2);
  assert.equal(updatedDoc.maxScore, 6);
  assert.ok(updatedDoc.evaluatedAt);
  assert.equal(updatedDoc.studentName, "Asha");

  // Second invocation must be idempotent and reuse cached JWKS + cached OAuth token
  const resp2 = await worker.fetch(
    new Request("https://worker.example/evaluate", {
      method: "POST",
      headers: { Origin: ORIGIN, "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ attemptId: "att-valid" })
    }),
    makeEnv()
  );
  const json2 = await resp2.json();
  assert.equal(resp2.status, 200);
  assert.equal(json2.alreadyEvaluated, true);
  assert.equal(json2.evaluation.score, 2);
  assert.deepEqual(backend.getCounts(), { jwksFetchCount: 1, oauthFetchCount: 1 });
});

test("Worker rejects invalid token, expired token, wrong audience, wrong origin, and cross-student access", async () => {
  resetFirebaseJwksCacheForTests();
  resetGoogleAuthCacheForTests();
  resetWorkerRateLimitForTests();

  const backend = makeMockFirestoreBackend({
    [docName("assessmentAttempts", "salamon-att")]: {
      studentUid: "salamon-uid",
      courseId: "java-full-stack-development",
      level: "basic",
      questionIds: ["q1"],
      answers: { q1: 0 },
      status: "submitted",
      score: null
    }
  });
  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });

  // Disallowed CORS origin
  const badOriginResp = await worker.fetch(
    new Request("https://worker.example/evaluate", { method: "POST", headers: { Origin: "https://evil.example" } }),
    makeEnv()
  );
  assert.equal(badOriginResp.status, 403);

  // Invalid signature token
  const validTok = await signFirebaseToken();
  const tamperedTok = validTok.slice(0, -4) + "AAAA";
  const badSigResp = await worker.fetch(
    new Request("https://worker.example/evaluate", {
      method: "POST",
      headers: { Authorization: `Bearer ${tamperedTok}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "salamon-att" })
    }),
    makeEnv()
  );
  assert.equal(badSigResp.status, 401);

  // Expired token
  const expiredTok = await signFirebaseToken({ payload: { exp: Math.floor(Date.now() / 1000) - 60 } });
  const expResp = await worker.fetch(
    new Request("https://worker.example/evaluate", {
      method: "POST",
      headers: { Authorization: `Bearer ${expiredTok}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "salamon-att" })
    }),
    makeEnv()
  );
  assert.equal(expResp.status, 401);

  // Wrong project audience
  const wrongAudTok = await signFirebaseToken({ payload: { aud: "other-project" } });
  const audResp = await worker.fetch(
    new Request("https://worker.example/evaluate", {
      method: "POST",
      headers: { Authorization: `Bearer ${wrongAudTok}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "salamon-att" })
    }),
    makeEnv()
  );
  assert.equal(audResp.status, 401);

  // Student trying to evaluate Salamon's attempt -> 403 Forbidden
  const stu2Tok = await signFirebaseToken({ payload: { sub: "other-student" } });
  const forbiddenResp = await worker.fetch(
    new Request("https://worker.example/evaluate", {
      method: "POST",
      headers: { Authorization: `Bearer ${stu2Tok}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "salamon-att" })
    }),
    makeEnv()
  );
  assert.equal(forbiddenResp.status, 403);
});

test("Admin with admin:true claim can evaluate an existing pending attempt (e.g. Salamon)", async () => {
  resetFirebaseJwksCacheForTests();
  resetGoogleAuthCacheForTests();
  resetWorkerRateLimitForTests();

  const backend = makeMockFirestoreBackend({
    [docName("questions", "q1")]: { courseId: "java-full-stack-development", level: "basic", options: ["A", "B", "C", "D"], marks: 1 },
    [docName("questionKeys", "q1")]: { questionId: "q1", courseId: "java-full-stack-development", level: "basic", correctIndex: 2, marks: 1 },
    [docName("assessmentAttempts", "salamon-pending")]: {
      studentUid: "salamon-uid",
      studentName: "Salamon",
      courseId: "java-full-stack-development",
      level: "basic",
      questionIds: ["q1"],
      answers: { q1: 2 },
      durationSeconds: 45,
      status: "submitted",
      score: null
    }
  });
  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const adminToken = await signFirebaseToken({ payload: { sub: "admin-uid", admin: true } });

  const resp = await worker.fetch(
    new Request("https://worker.example/evaluate", {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "salamon-pending" })
    }),
    makeEnv()
  );
  assert.equal(resp.status, 200);
  const body = await resp.json();
  assert.equal(body.evaluation.score, 1);
  assert.equal(body.evaluation.percentage, 100);
  assert.equal(backend.getDocData(docName("assessmentAttempts", "salamon-pending")).status, "evaluated");
});

test("Concurrent requests for the same attemptId resolve safely without duplicate scoring", async () => {
  resetFirebaseJwksCacheForTests();
  resetGoogleAuthCacheForTests();
  resetWorkerRateLimitForTests();

  const backend = makeMockFirestoreBackend({
    [docName("questions", "q1")]: { courseId: "java-full-stack-development", level: "basic", options: ["A", "B", "C", "D"], marks: 1 },
    [docName("questionKeys", "q1")]: { questionId: "q1", courseId: "java-full-stack-development", level: "basic", correctIndex: 0, marks: 1 },
    [docName("assessmentAttempts", "att-race")]: {
      studentUid: "stu-1",
      courseId: "java-full-stack-development",
      level: "basic",
      questionIds: ["q1"],
      answers: { q1: 0 },
      durationSeconds: 30,
      status: "submitted",
      score: null
    }
  });
  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const token = await signFirebaseToken({ payload: { sub: "stu-1" } });

  const [r1, r2] = await Promise.all([
    worker.fetch(
      new Request("https://worker.example/evaluate", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: "att-race" })
      }),
      makeEnv()
    ),
    worker.fetch(
      new Request("https://worker.example/evaluate", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: "att-race" })
      }),
      makeEnv()
    )
  ]);

  assert.equal(r1.status, 200);
  assert.equal(r2.status, 200);
  const [b1, b2] = await Promise.all([r1.json(), r2.json()]);
  assert.equal(b1.evaluation.score, 1);
  assert.equal(b2.evaluation.score, 1);
  assert.notEqual(b1.alreadyEvaluated, b2.alreadyEvaluated, "One request commits and the losing concurrent retry sees alreadyEvaluated=true");
});

test("evaluateSubmittedAttempt deduplicates IDs and rejects cross-course and cross-level questions", () => {
  const attempt = {
    courseId: "python-full-stack-development",
    level: "intermediate",
    questionIds: ["q1", "q1", "q-cross-course", "q-cross-level"],
    answers: { q1: 1, "q-cross-course": 0, "q-cross-level": 0 },
    durationSeconds: 90
  };
  const qDocs = new Map([
    ["q1", { courseId: "python-full-stack-development", level: "intermediate", options: ["A", "B", "C", "D"], marks: 2 }],
    ["q-cross-course", { courseId: "java-full-stack-development", level: "intermediate", options: ["A", "B", "C", "D"], marks: 5 }],
    ["q-cross-level", { courseId: "python-full-stack-development", level: "basic", options: ["A", "B", "C", "D"], marks: 5 }]
  ]);
  const kDocs = new Map([
    ["q1", { courseId: "python-full-stack-development", level: "intermediate", correctIndex: 1, marks: 2 }],
    ["q-cross-course", { courseId: "java-full-stack-development", level: "intermediate", correctIndex: 0, marks: 5 }],
    ["q-cross-level", { courseId: "python-full-stack-development", level: "basic", correctIndex: 0, marks: 5 }]
  ]);

  const res = evaluateSubmittedAttempt(attempt, kDocs, qDocs);
  assert.equal(res.totalQuestions, 1);
  assert.equal(res.score, 2);
  assert.equal(res.maxScore, 2);
  assert.equal(res.percentage, 100);
  assert.deepEqual(res.rejectedQuestionIds, ["q-cross-course", "q-cross-level"]);
});

test("GET /review blocks unevaluated attempts and cross-student reads, returns verified MCQ & Coding review without hiddenCases", async () => {
  resetFirebaseJwksCacheForTests();
  resetGoogleAuthCacheForTests();
  resetWorkerRateLimitForTests();

  const dbPrefix = `projects/${PROJECT_ID}/databases/${DB_ID}/documents`;
  const backend = makeMockFirestoreBackend({
    [`${dbPrefix}/assessmentAttempts/att-pending`]: {
      studentUid: "stu-1",
      courseId: "java-full-stack-development",
      level: "basic",
      status: "submitted",
      questionIds: ["q1"],
      answers: { q1: 0 }
    },
    [`${dbPrefix}/assessmentAttempts/att-eval-1`]: {
      studentUid: "stu-1",
      courseId: "java-full-stack-development",
      courseTitle: "Java Full Stack Development",
      level: "basic",
      status: "evaluated",
      questionIds: ["q1", "q2", "q3"],
      answers: { q1: 1, q2: 0 },
      score: 1,
      maxScore: 3,
      codingQuestionIds: ["cq1"],
      codingScore: 5,
      codingMaxScore: 10,
      combinedScore: 6,
      combinedMaxScore: 13,
      percentage: 46,
      totalQuestions: 3,
      correctCount: 1,
      incorrectCount: 1,
      unansweredCount: 1
    },
    [`${dbPrefix}/questions/q1`]: {
      courseId: "java-full-stack-development",
      level: "basic",
      questionNumber: 1,
      questionText: "What does JVM stand for?",
      options: ["Java Visual Machine", "Java Virtual Machine", "Just Virtual Memory", "Java Version Manager"],
      marks: 1
    },
    [`${dbPrefix}/questionKeys/q1`]: {
      correctIndex: 1,
      marks: 1,
      explanation: "JVM stands for Java Virtual Machine, which executes Java bytecode."
    },
    [`${dbPrefix}/questions/q2`]: {
      courseId: "java-full-stack-development",
      level: "basic",
      questionNumber: 2,
      questionText: "Which keyword inherits a class in Java?",
      options: ["implements", "extends", "inherits", "super"],
      marks: 1
    },
    [`${dbPrefix}/questionKeys/q2`]: {
      correctIndex: 1,
      marks: 1,
      explanation: "The extends keyword creates subclass inheritance in Java."
    },
    [`${dbPrefix}/questions/q3`]: {
      courseId: "java-full-stack-development",
      level: "basic",
      questionNumber: 3,
      questionText: "Legacy question without explanation?",
      options: ["A", "B", "C", "D"],
      marks: 1
    },
    [`${dbPrefix}/questionKeys/q3`]: {
      correctIndex: 2,
      marks: 1
    },
    [`${dbPrefix}/codingQuestions/cq1`]: {
      courseId: "java-full-stack-development",
      level: "basic",
      questionNumber: 1,
      title: "Sum Two Numbers",
      description: "Read two integers and print their sum.",
      inputFormat: "Two integers",
      outputFormat: "Single integer",
      constraints: "1 <= a, b <= 1000",
      sampleCases: [{ input: "2 3", expectedOutput: "5" }],
      marks: 10
    },
    [`${dbPrefix}/codingQuestionKeys/cq1`]: {
      hiddenCases: [{ input: "SECRET_HIDDEN_INPUT_99", expectedOutput: "SECRET_HIDDEN_OUT_199", weight: 5 }],
      sampleSolution: "import java.util.*; public class Main { public static void main(String[] a){ Scanner s=new Scanner(System.in); System.out.println(s.nextInt()+s.nextInt()); } }",
      solutionExplanation: "Read both integers using Scanner and print a + b."
    },
    [`${dbPrefix}/codingSubmissions/att-eval-1_cq1`]: {
      attemptId: "att-eval-1",
      studentUid: "stu-1",
      codingQuestionId: "cq1",
      languageId: "java",
      languageName: "Java 17",
      sourceCode: "public class Main { public static void main(String[] a) { System.out.println(5); } }",
      status: "Wrong Answer",
      passedCount: 1,
      failedCount: 1,
      totalCases: 2,
      hiddenPassedCount: 0,
      hiddenTotalCount: 1,
      score: 5,
      maxScore: 10,
      sampleResults: [{ index: 0, passed: true, status: "Accepted", stdout: "5", expectedOutput: "5" }]
    }
  });

  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const env = makeEnv();
  const stu1Token = await signFirebaseToken({ payload: { sub: "stu-1" } });
  const stu2Token = await signFirebaseToken({ payload: { sub: "stu-2" } });
  const adminToken = await signFirebaseToken({ payload: { sub: "admin-uid", admin: true } });

  // 1. Pre-evaluation submitted attempt must be blocked (409)
  const pendingRes = await worker.fetch(
    new Request("https://worker.example/review?attemptId=att-pending", {
      method: "GET",
      headers: { Authorization: `Bearer ${stu1Token}`, Origin: ORIGIN }
    }),
    env
  );
  const pendingBody = await pendingRes.json();
  assert.equal(pendingRes.status, 409, `Expected 409, got ${pendingRes.status}: ${JSON.stringify(pendingBody)}`);
  assert.equal(pendingBody.code, "ATTEMPT_NOT_EVALUATED");
  assert.equal(JSON.stringify(pendingBody).includes("Java Virtual Machine"), false);

  // 2. Another student must get 403
  const forbiddenRes = await worker.fetch(
    new Request("https://worker.example/review?attemptId=att-eval-1", {
      method: "GET",
      headers: { Authorization: `Bearer ${stu2Token}`, Origin: ORIGIN }
    }),
    env
  );
  assert.equal(forbiddenRes.status, 403);

  // 3. Owner gets full verified review without hiddenCases leak
  const okRes = await worker.fetch(
    new Request("https://worker.example/review?attemptId=att-eval-1", {
      method: "GET",
      headers: { Authorization: `Bearer ${stu1Token}`, Origin: ORIGIN }
    }),
    env
  );
  assert.equal(okRes.status, 200);
  const body = await okRes.json();
  const rawBody = JSON.stringify(body);
  assert.equal(rawBody.includes("SECRET_HIDDEN_INPUT_99"), false);
  assert.equal(rawBody.includes("SECRET_HIDDEN_OUT_199"), false);

  assert.equal(body.ok, true);
  assert.equal(body.mcqReview.length, 3);
  assert.equal(body.mcqReview[0].status, "correct");
  assert.equal(body.mcqReview[0].selectedIndex, 1);
  assert.equal(body.mcqReview[0].correctIndex, 1);
  assert.match(body.mcqReview[0].explanation, /Java Virtual Machine/);
  assert.equal(body.mcqReview[1].status, "incorrect");
  assert.equal(body.mcqReview[1].selectedIndex, 0);
  assert.equal(body.mcqReview[1].correctIndex, 1);
  assert.equal(body.mcqReview[2].status, "unanswered");
  assert.equal(body.mcqReview[2].selectedIndex, null);
  assert.equal(body.mcqReview[2].explanation, "");

  assert.equal(body.codingReview.length, 1);
  assert.equal(body.codingReview[0].languageName, "Java 17");
  assert.equal(body.codingReview[0].passedCount, 1);
  assert.equal(body.codingReview[0].failedCount, 1);
  assert.equal(body.codingReview[0].expectedOutput, "5");
  assert.match(body.codingReview[0].sampleSolution, /Scanner/);
  assert.match(body.codingReview[0].solutionExplanation, /Scanner/);

  // 4. Admin can view evaluated attempt review
  const adminRes = await worker.fetch(
    new Request("https://worker.example/review?attemptId=att-eval-1", {
      method: "GET",
      headers: { Authorization: `Bearer ${adminToken}`, Origin: ORIGIN }
    }),
    env
  );
  assert.equal(adminRes.status, 200);
});
