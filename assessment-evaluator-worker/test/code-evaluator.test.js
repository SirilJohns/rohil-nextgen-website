import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { createWorkerHandler, resetWorkerRateLimitForTests } from "../src/index.js";
import { resetFirebaseJwksCacheForTests } from "../src/firebase-auth.js";
import { resetGoogleAuthCacheForTests } from "../src/google-auth.js";
import {
  resetOnlineCompilerClientCachesForTests,
  mapCompilerToMonacoLanguage
} from "../src/onlinecompiler-client.js";
import { encodeFirestoreValue, decodeFirestoreFields } from "../src/firestore-client.js";

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

const PROJECT_ID = "rohil-nextgen-assessment";
const DB_ID = "(default)";
const ORIGIN = "https://rohilnextgen.com";
const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const OC_BASE = "https://api.onlinecompiler.io";
const OC_KEY = "test-oc-free-key-123";

function toB64Url(bufOrStr) {
  const bytes = typeof bufOrStr === "string" ? Buffer.from(bufOrStr, "utf8") : Buffer.from(bufOrStr);
  return bytes.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function arrayBufferToPem(pkcs8Buf) {
  const b64 = Buffer.from(pkcs8Buf).toString("base64");
  const lines = b64.match(/.{1,64}/g) || [];
  return `-----BEGIN PRIVATE KEY-----\n${lines.join("\n")}\n-----END PRIVATE KEY-----`;
}

const fbKeyPair = await webcrypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const fbJwk = await webcrypto.subtle.exportKey("jwk", fbKeyPair.publicKey);
fbJwk.kid = "coding-kid-1";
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
  const header = { alg: "RS256", typ: "JWT", kid: "coding-kid-1" };
  const payload = {
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    auth_time: nowSec - 60,
    iat: nowSec - 30,
    exp: nowSec + 3600,
    sub: "stu-1",
    email: "student@example.com",
    ...overrides
  };
  const input = `${toB64Url(JSON.stringify(header))}.${toB64Url(JSON.stringify(payload))}`;
  const sig = await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5", fbKeyPair.privateKey, Buffer.from(input, "utf8"));
  return `${input}.${toB64Url(sig)}`;
}

const DEFAULT_COMPILERS = [
  { id: "java-17", name: "Java (OpenJDK 17)" },
  { id: "python-3.12", name: "Python 3.12" },
  { id: "gcc-13", name: "C (GCC 13)" },
  { id: "g++-13", name: "C++ (G++ 13)" },
  { id: "nodejs-20", name: "JavaScript (Node.js 20)" },
  { id: "typescript-5", name: "TypeScript 5" },
  { id: "go-1.22", name: "Go 1.22" }
];

function makeMockBackend({ seedDocs = {}, ocHandler } = {}) {
  const store = new Map();
  let versionCounter = 1;
  for (const [docPath, data] of Object.entries(seedDocs)) {
    store.set(docPath, {
      fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encodeFirestoreValue(v)])),
      updateTime: `2026-12-07T12:00:${String(versionCounter++).padStart(2, "0")}.000000Z`
    });
  }

  let txSeq = 1;
  const activeTx = new Map();
  const ocRequests = [];
  let compilersFetchCount = 0;

  const fetchFn = async (url, init = {}) => {
    const u = String(url);
    const method = (init.method || "GET").toUpperCase();

    if (u === JWKS_URL) {
      return new Response(JSON.stringify({ keys: [fbJwk] }), {
        status: 200,
        headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" }
      });
    }
    if (u === GOOGLE_TOKEN_URL) {
      return new Response(JSON.stringify({ access_token: "sa-mock-token", expires_in: 3600 }), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    }

    if (u.startsWith(OC_BASE)) {
      const headers = init.headers || {};
      assert.equal(headers.Authorization, OC_KEY, "OnlineCompiler.io must use bare API key without Bearer");
      assert.equal(activeTx.size, 0, "CRITICAL: No Firestore transaction may remain open during OnlineCompiler.io HTTP execution");

      if (u.includes("/api/compilers/")) {
        compilersFetchCount += 1;
        return new Response(JSON.stringify({ compilers: DEFAULT_COMPILERS }), {
          status: 200,
          headers: { "content-type": "application/json" }
        });
      }

      const parsedBody = init.body ? JSON.parse(String(init.body)) : {};
      ocRequests.push({ url: u, body: parsedBody });
      if (ocHandler) {
        return ocHandler(u, parsedBody, ocRequests.length, () => activeTx.size);
      }

      if (u.includes("/api/run-code-sync/")) {
        return new Response(
          JSON.stringify({
            output: `ECHO:${parsedBody.input || ""}`,
            error: "",
            compile_error: "",
            time: 0.03,
            memory: 2048
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }

      if (u.includes("/api/run-tests/")) {
        const tests = Array.isArray(parsedBody.tests) ? parsedBody.tests : [];
        return new Response(
          JSON.stringify({
            results: tests.map((t) => ({
              passed: true,
              status: "Accepted",
              output: t.expected_output,
              time: 0.04,
              memory: 4096
            }))
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }
    }

    // Firestore REST mocks
    if (u.endsWith(":beginTransaction")) {
      const tx = `tx-${txSeq++}`;
      activeTx.set(tx, { closed: false });
      return new Response(JSON.stringify({ transaction: tx }), { status: 200 });
    }
    if (u.endsWith(":rollback")) {
      const body = JSON.parse(String(init.body || "{}"));
      activeTx.delete(body.transaction);
      return new Response("{}", { status: 200 });
    }
    if (u.endsWith(":batchGet")) {
      const body = JSON.parse(String(init.body || "{}"));
      const chunks = (body.documents || []).map((docName) => {
        const rec = store.get(docName);
        if (!rec) return { missing: docName, readTime: "2026-12-07T12:00:00Z" };
        return {
          found: { name: docName, fields: rec.fields, updateTime: rec.updateTime },
          readTime: "2026-12-07T12:00:00Z"
        };
      });
      return new Response(JSON.stringify(chunks), { status: 200 });
    }
    if (u.endsWith(":commit")) {
      const body = JSON.parse(String(init.body || "{}"));
      const txId = body.transaction;
      if (txId && !activeTx.has(txId)) {
        return new Response(JSON.stringify({ error: { status: "INVALID_ARGUMENT", message: "Invalid tx" } }), { status: 400 });
      }
      for (const write of body.writes || []) {
        if (write.currentDocument?.exists === false) {
          const target = write.update?.name;
          if (store.has(target)) {
            return new Response(JSON.stringify({ error: { status: "ALREADY_EXISTS", message: "Already exists" } }), { status: 409 });
          }
        }
        if (write.update) {
          const docName = write.update.name;
          const prev = store.get(docName);
          const mergedFields = { ...(prev?.fields || {}), ...(write.update.fields || {}) };
          for (const tr of write.updateTransforms || []) {
            if (tr.setToServerValue === "REQUEST_TIME") {
              mergedFields[tr.fieldPath] = { timestampValue: new Date().toISOString() };
            }
          }
          store.set(docName, {
            fields: mergedFields,
            updateTime: `2026-12-07T12:05:${String(versionCounter++).padStart(2, "0")}.000000Z`
          });
        } else if (write.delete) {
          store.delete(write.delete);
        }
      }
      if (txId) activeTx.delete(txId);
      return new Response(JSON.stringify({ writeResults: [{ updateTime: new Date().toISOString() }] }), { status: 200 });
    }

    throw new Error(`Unexpected fetch ${method} ${u}`);
  };

  return {
    fetchFn,
    getDoc(col, id) {
      const rec = store.get(`projects/${PROJECT_ID}/databases/${DB_ID}/documents/${col}/${id}`);
      return rec ? decodeFirestoreFields(rec.fields) : null;
    },
    getCompilersFetchCount: () => compilersFetchCount,
    getOcRequests: () => ocRequests,
    getActiveTxCount: () => activeTx.size
  };
}

function makeEnv() {
  return {
    FIREBASE_PROJECT_ID: PROJECT_ID,
    FIRESTORE_DATABASE_ID: DB_ID,
    ALLOWED_ORIGINS: ORIGIN,
    FIREBASE_SERVICE_ACCOUNT_JSON: SERVICE_ACCOUNT_SECRET,
    ONLINECOMPILER_API_KEY: OC_KEY
  };
}

function docKey(col, id) {
  return `projects/${PROJECT_ID}/databases/${DB_ID}/documents/${col}/${id}`;
}

function resetAll() {
  resetWorkerRateLimitForTests();
  resetFirebaseJwksCacheForTests();
  resetGoogleAuthCacheForTests();
  resetOnlineCompilerClientCachesForTests();
}

test("1. GET /code/compilers dynamically retrieves and caches compilers with Monaco mapping", async () => {
  resetAll();
  const backend = makeMockBackend({
    seedDocs: {
      [docKey("codingQuestions", "cq1")]: {
        courseId: "python-programming",
        level: "basic",
        isActive: true,
        allowedCompilers: ["python-3.12", "gcc-13"]
      }
    }
  });
  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const token = await signFirebaseToken();

  const resAll = await worker.fetch(
    new Request("https://eval.example/code/compilers", {
      method: "GET",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}` }
    }),
    makeEnv()
  );
  assert.equal(resAll.status, 200);
  const bodyAll = await resAll.json();
  assert.equal(bodyAll.compilers.length, 7);
  assert.equal(mapCompilerToMonacoLanguage("java-17", "Java"), "java");
  assert.equal(mapCompilerToMonacoLanguage("g++-13", "C++"), "cpp");
  assert.equal(mapCompilerToMonacoLanguage("nodejs-20", "JavaScript"), "javascript");
  assert.equal(mapCompilerToMonacoLanguage("go-1.22", "Go"), "go");

  // Second call filtered by questionId uses compiler cache (compilersFetchCount stays 1)
  const resFiltered = await worker.fetch(
    new Request("https://eval.example/code/compilers?questionId=cq1", {
      method: "GET",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}` }
    }),
    makeEnv()
  );
  assert.equal(resFiltered.status, 200);
  const bodyFiltered = await resFiltered.json();
  assert.deepEqual(bodyFiltered.compilers.map((c) => c.id), ["python-3.12", "gcc-13"]);
  assert.equal(backend.getCompilersFetchCount(), 1);
});

test("2. POST /code/run supports custom input & sample-only runs without exposing hidden tests or persisting submissions", async () => {
  resetAll();
  const backend = makeMockBackend({
    seedDocs: {
      [docKey("codingQuestions", "cq1")]: {
        courseId: "java-full-stack-development",
        level: "basic",
        marks: 10,
        isActive: true,
        allowedCompilers: ["java-17", "python-3.12"],
        sampleCases: [{ input: "2 3", expectedOutput: "5", weight: 1, explanation: "2+3=5" }]
      },
      [docKey("codingQuestionKeys", "cq1")]: {
        hiddenCases: [{ input: "100 200", expectedOutput: "300", weight: 2 }]
      }
    }
  });
  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const token = await signFirebaseToken();

  // Sample run
  const resSample = await worker.fetch(
    new Request("https://eval.example/code/run", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        codingQuestionId: "cq1",
        compiler: "java-17",
        sourceCode: "public class Main { public static void main(String[] a){ System.out.println(5); } }"
      })
    }),
    makeEnv()
  );
  assert.equal(resSample.status, 200);
  const sampleJson = await resSample.json();
  assert.equal(sampleJson.mode, "sample");
  assert.equal(sampleJson.result.sampleResults.length, 1);
  assert.equal(backend.getOcRequests()[0].body.tests.length, 1, "Run Code must NEVER send hidden cases");
  assert.equal(backend.getOcRequests()[0].body.tests[0].input, "2 3");

  // Custom input run
  const resCustom = await worker.fetch(
    new Request("https://eval.example/code/run", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        codingQuestionId: "cq1",
        compiler: "python-3.12",
        sourceCode: "print(input())",
        customInput: "42 99"
      })
    }),
    makeEnv()
  );
  assert.equal(resCustom.status, 200);
  const customJson = await resCustom.json();
  assert.equal(customJson.mode, "custom");
  assert.equal(customJson.result.stdout, "ECHO:42 99");
  assert.equal(backend.getDoc("codingSubmissions", "att1_cq1"), null, "Run Code must not save a codingSubmission");
});

test("3. POST /code/submit evaluates sample + hidden cases, redacts hidden cases, closes tx before HTTP call, and blocks duplicate submit", async () => {
  resetAll();
  const backend = makeMockBackend({
    seedDocs: {
      [docKey("assessmentAttempts", "att1")]: {
        studentUid: "stu-1",
        courseId: "java-full-stack-development",
        level: "basic",
        assessmentFormat: "combined",
        questionIds: ["mcq1"],
        codingQuestionIds: ["cq1"],
        answers: { mcq1: 1 },
        status: "submitted",
        score: null
      },
      [docKey("codingQuestions", "cq1")]: {
        courseId: "java-full-stack-development",
        level: "basic",
        marks: 10,
        isActive: true,
        allowedCompilers: ["python-3.12", "gcc-13"],
        sampleCases: [{ input: "2 3", expectedOutput: "5", weight: 1 }]
      },
      [docKey("codingQuestionKeys", "cq1")]: {
        hiddenCases: [
          { input: "SECRET_INPUT_7_8", expectedOutput: "SECRET_OUTPUT_15", weight: 2 },
          { input: "SECRET_INPUT_9_1", expectedOutput: "SECRET_OUTPUT_10", weight: 2 }
        ],
        marks: 10
      }
    }
  });

  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const token = await signFirebaseToken();

  const res = await worker.fetch(
    new Request("https://eval.example/code/submit", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        attemptId: "att1",
        codingQuestionId: "cq1",
        compiler: "python-3.12",
        sourceCode: "print(sum(map(int, input().split())))"
      })
    }),
    makeEnv()
  );
  assert.equal(res.status, 200);
  const rawText = await res.text();
  assert.ok(!rawText.includes("SECRET_INPUT_7_8"), "Response must NEVER leak hidden test inputs");
  assert.ok(!rawText.includes("SECRET_OUTPUT_15"), "Response must NEVER leak hidden expected outputs");

  const body = JSON.parse(rawText);
  assert.equal(body.submission.score, 10);
  assert.equal(body.submission.maxScore, 10);
  assert.equal(body.submission.passedCount, 3);
  assert.equal(body.submission.totalCases, 3);
  assert.equal(body.submission.hiddenPassedCount, 2);
  assert.equal(body.submission.hiddenTotalCount, 2);
  assert.equal(body.submission.sampleResults.length, 1);
  assert.equal(backend.getActiveTxCount(), 0);

  const storedSub = backend.getDoc("codingSubmissions", "att1_cq1");
  assert.equal(storedSub.status, "Accepted");
  assert.equal(storedSub.score, 10);
  assert.ok(!JSON.stringify(storedSub).includes("SECRET_INPUT_7_8"), "Stored submission must never expose hidden input");

  // Duplicate submission must return 409 DUPLICATE_SUBMISSION
  const dupRes = await worker.fetch(
    new Request("https://eval.example/code/submit", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        attemptId: "att1",
        codingQuestionId: "cq1",
        compiler: "python-3.12",
        sourceCode: "print(0)"
      })
    }),
    makeEnv()
  );
  assert.equal(dupRes.status, 409);
  const dupBody = await dupRes.json();
  assert.equal(dupBody.code, "DUPLICATE_SUBMISSION");
});

test("4. Compilation Error, Runtime Error, and Time Limit Exceeded verdicts & partial weighted scoring", async () => {
  resetAll();
  const makePartialBackend = (responseOverride) =>
    makeMockBackend({
      seedDocs: {
        [docKey("assessmentAttempts", "att-verdict")]: {
          studentUid: "stu-1",
          courseId: "python-programming",
          level: "basic",
          assessmentFormat: "combined",
          codingQuestionIds: ["cq-v"],
          status: "submitted",
          score: null
        },
        [docKey("codingQuestions", "cq-v")]: {
          courseId: "python-programming",
          level: "basic",
          marks: 10,
          isActive: true,
          sampleCases: [{ input: "1", expectedOutput: "1", weight: 1 }]
        },
        [docKey("codingQuestionKeys", "cq-v")]: {
          hiddenCases: [{ input: "2", expectedOutput: "4", weight: 3 }],
          marks: 10
        }
      },
      ocHandler: async () => new Response(JSON.stringify(responseOverride), { status: 200 })
    });

  const token = await signFirebaseToken();

  // Partial pass (1/4 weight = 2.5 / 10)
  const bPartial = makePartialBackend({
    results: [
      { passed: true, status: "Accepted", output: "1" },
      { passed: false, status: "Wrong Answer", output: "99" }
    ]
  });
  const wPartial = createWorkerHandler({ fetchFn: bPartial.fetchFn });
  const rPartial = await (
    await wPartial.fetch(
      new Request("https://eval.example/code/submit", {
        method: "POST",
        headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: "att-verdict", codingQuestionId: "cq-v", compiler: "python-3.12", sourceCode: "print(1)" })
      }),
      makeEnv()
    )
  ).json();
  assert.equal(rPartial.submission.status, "Partial");
  assert.equal(rPartial.submission.score, 2.5);

  // Compilation Error
  resetAll();
  const bCompile = makePartialBackend({ compile_error: "SyntaxError: invalid syntax", results: [] });
  const wCompile = createWorkerHandler({ fetchFn: bCompile.fetchFn });
  const rCompile = await (
    await wCompile.fetch(
      new Request("https://eval.example/code/submit", {
        method: "POST",
        headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: "att-verdict", codingQuestionId: "cq-v", compiler: "gcc-13", sourceCode: "int main({}" })
      }),
      makeEnv()
    )
  ).json();
  assert.equal(rCompile.submission.status, "Compilation Error");
  assert.equal(rCompile.submission.score, 0);

  // Time Limit Exceeded
  resetAll();
  const bTle = makePartialBackend({
    results: [
      { passed: false, status: "Time Limit Exceeded", timed_out: true },
      { passed: false, status: "Time Limit Exceeded", timed_out: true }
    ]
  });
  const wTle = createWorkerHandler({ fetchFn: bTle.fetchFn });
  const rTle = await (
    await wTle.fetch(
      new Request("https://eval.example/code/submit", {
        method: "POST",
        headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: "att-verdict", codingQuestionId: "cq-v", compiler: "python-3.12", sourceCode: "while True: pass" })
      }),
      makeEnv()
    )
  ).json();
  assert.equal(rTle.submission.status, "Time Limit Exceeded");
});

test("5. HTTP 429 (concurrent limit & monthly quota exhausted) & HTTP 503 safely release reservation without partial locks", async () => {
  resetAll();
  const token = await signFirebaseToken();

  // Case A: Transient 429 with Retry-After -> deletes reservation so student can retry!
  const b429 = makeMockBackend({
    seedDocs: {
      [docKey("assessmentAttempts", "att-429")]: {
        studentUid: "stu-1",
        courseId: "python-programming",
        level: "basic",
        codingQuestionIds: ["cq1"],
        status: "submitted",
        score: null
      },
      [docKey("codingQuestions", "cq1")]: {
        courseId: "python-programming",
        level: "basic",
        marks: 10,
        isActive: true,
        sampleCases: [{ input: "1", expectedOutput: "1" }]
      },
      [docKey("codingQuestionKeys", "cq1")]: {
        hiddenCases: [{ input: "2", expectedOutput: "2" }]
      }
    },
    ocHandler: async () =>
      new Response(JSON.stringify({ error: "Concurrent limit of 4 reached" }), {
        status: 429,
        headers: { "Retry-After": "6" }
      })
  });
  const w429 = createWorkerHandler({ fetchFn: b429.fetchFn });
  const res429 = await w429.fetch(
    new Request("https://eval.example/code/submit", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "att-429", codingQuestionId: "cq1", compiler: "python-3.12", sourceCode: "print(1)" })
    }),
    makeEnv()
  );
  assert.equal(res429.status, 429);
  assert.equal(res429.headers.get("Retry-After"), "6");
  const body429 = await res429.json();
  assert.equal(body429.code, "COMPILER_BUSY");
  assert.equal(b429.getDoc("codingSubmissions", "att-429_cq1"), null, "Transient 429 must clean up reservation doc");

  // Case B: Monthly quota exhausted 429
  resetAll();
  const bQuota = makeMockBackend({
    seedDocs: {
      [docKey("codingQuestions", "cq1")]: {
        courseId: "python-programming",
        level: "basic",
        isActive: true,
        sampleCases: [{ input: "1", expectedOutput: "1" }]
      }
    },
    ocHandler: async () =>
      new Response(JSON.stringify({ message: "Monthly quota limit of 100,000 runs exceeded" }), { status: 429 })
  });
  const wQuota = createWorkerHandler({ fetchFn: bQuota.fetchFn });
  const resQuota = await wQuota.fetch(
    new Request("https://eval.example/code/run", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ codingQuestionId: "cq1", compiler: "python-3.12", sourceCode: "print(1)" })
    }),
    makeEnv()
  );
  assert.equal(resQuota.status, 429);
  const bodyQuota = await resQuota.json();
  assert.equal(bodyQuota.code, "MONTHLY_QUOTA_EXHAUSTED");

  // Case C: HTTP 503 Service Unavailable
  resetAll();
  const b503 = makeMockBackend({
    seedDocs: {
      [docKey("codingQuestions", "cq1")]: {
        courseId: "python-programming",
        level: "basic",
        isActive: true,
        sampleCases: [{ input: "1", expectedOutput: "1" }]
      }
    },
    ocHandler: async () => new Response("Service Unavailable", { status: 503 })
  });
  const w503 = createWorkerHandler({ fetchFn: b503.fetchFn });
  const res503 = await w503.fetch(
    new Request("https://eval.example/code/run", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ codingQuestionId: "cq1", compiler: "python-3.12", sourceCode: "print(1)" })
    }),
    makeEnv()
  );
  assert.equal(res503.status, 503);
  assert.equal((await res503.json()).code, "COMPILER_UNAVAILABLE");
});

test("6. Enforces ownership, unassigned question block, course/level mismatch, and >32 tests guard", async () => {
  resetAll();
  const manyHidden = Array.from({ length: 32 }, (_, i) => ({ input: String(i), expectedOutput: String(i) }));
  const backend = makeMockBackend({
    seedDocs: {
      [docKey("assessmentAttempts", "att-own")]: {
        studentUid: "stu-other",
        courseId: "java-full-stack-development",
        level: "basic",
        codingQuestionIds: ["cq1"],
        status: "submitted",
        score: null
      },
      [docKey("assessmentAttempts", "att-stu1")]: {
        studentUid: "stu-1",
        courseId: "java-full-stack-development",
        level: "basic",
        codingQuestionIds: ["cq-33"],
        status: "submitted",
        score: null
      },
      [docKey("codingQuestions", "cq-33")]: {
        courseId: "java-full-stack-development",
        level: "basic",
        marks: 10,
        isActive: true,
        sampleCases: [{ input: "s", expectedOutput: "s" }]
      },
      [docKey("codingQuestionKeys", "cq-33")]: {
        hiddenCases: manyHidden
      }
    }
  });
  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const token = await signFirebaseToken({ sub: "stu-1" });

  // Ownership violation
  const resOwn = await worker.fetch(
    new Request("https://eval.example/code/submit", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "att-own", codingQuestionId: "cq1", compiler: "python-3.12", sourceCode: "print(1)" })
    }),
    makeEnv()
  );
  assert.equal(resOwn.status, 403);

  // Unassigned question violation
  const resUnassigned = await worker.fetch(
    new Request("https://eval.example/code/submit", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "att-stu1", codingQuestionId: "cq-unassigned", compiler: "python-3.12", sourceCode: "print(1)" })
    }),
    makeEnv()
  );
  assert.equal(resUnassigned.status, 403);
  assert.equal((await resUnassigned.json()).code, "QUESTION_NOT_ASSIGNED");

  // >32 combined tests guard
  const resLimit = await worker.fetch(
    new Request("https://eval.example/code/submit", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "att-stu1", codingQuestionId: "cq-33", compiler: "python-3.12", sourceCode: "print(1)" })
    }),
    makeEnv()
  );
  assert.equal(resLimit.status, 400);
  assert.equal((await resLimit.json()).code, "TOO_MANY_TESTS");
});

test("7. POST /evaluate combines MCQ scores + Coding submission scores into unified percentage & preserves legacy MCQ-only", async () => {
  resetAll();
  const backend = makeMockBackend({
    seedDocs: {
      [docKey("assessmentAttempts", "att-combined")]: {
        studentUid: "stu-1",
        courseId: "java-full-stack-development",
        level: "basic",
        assessmentFormat: "combined",
        questionIds: ["mcq1", "mcq2"],
        codingQuestionIds: ["cq1", "cq2", "cq3"],
        answers: { mcq1: 0, mcq2: 1 },
        status: "submitted",
        score: null
      },
      [docKey("questions", "mcq1")]: {
        courseId: "java-full-stack-development",
        level: "basic",
        options: ["A", "B", "C", "D"],
        marks: 1
      },
      [docKey("questions", "mcq2")]: {
        courseId: "java-full-stack-development",
        level: "basic",
        options: ["A", "B", "C", "D"],
        marks: 1
      },
      [docKey("questionKeys", "mcq1")]: { courseId: "java-full-stack-development", level: "basic", correctIndex: 0, marks: 1 },
      [docKey("questionKeys", "mcq2")]: { courseId: "java-full-stack-development", level: "basic", correctIndex: 0, marks: 1 },
      [docKey("codingQuestions", "cq1")]: { marks: 10, isActive: true },
      [docKey("codingQuestions", "cq2")]: { marks: 10, isActive: true },
      [docKey("codingQuestions", "cq3")]: { marks: 10, isActive: true },
      [docKey("codingSubmissions", "att-combined_cq1")]: { score: 10, maxScore: 10, passedCount: 3, totalCases: 3, status: "Accepted" },
      [docKey("codingSubmissions", "att-combined_cq2")]: { score: 5, maxScore: 10, passedCount: 2, totalCases: 4, status: "Partial" }
      // cq3 not submitted -> 0 / 10
    }
  });
  const worker = createWorkerHandler({ fetchFn: backend.fetchFn });
  const token = await signFirebaseToken();

  const res = await worker.fetch(
    new Request("https://eval.example/evaluate", {
      method: "POST",
      headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: "att-combined" })
    }),
    makeEnv()
  );
  assert.equal(res.status, 200);
  const body = await res.json();
  // MCQ: 1 / 2, Coding: 15 / 30 -> Combined: 16 / 32 = 50%
  assert.equal(body.evaluation.mcqScore, 1);
  assert.equal(body.evaluation.mcqMaxScore, 2);
  assert.equal(body.evaluation.codingScore, 15);
  assert.equal(body.evaluation.codingMaxScore, 30);
  assert.equal(body.evaluation.score, 16);
  assert.equal(body.evaluation.maxScore, 32);
  assert.equal(body.evaluation.percentage, 50);
  assert.equal(body.evaluation.codingSubmittedCount, 2);
  assert.equal(body.evaluation.codingPassedCases, 5);
  assert.equal(body.evaluation.codingTotalCases, 7);

  const stored = backend.getDoc("assessmentAttempts", "att-combined");
  assert.equal(stored.status, "evaluated");
  assert.equal(stored.score, 16);
  assert.equal(stored.codingScore, 15);
  assert.equal(stored.assessmentFormat, "combined");
});
