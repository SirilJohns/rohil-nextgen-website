/**
 * OnlineCompiler.io Free Plan REST API client for Cloudflare Workers.
 * Documentation: https://onlinecompiler.io/docs
 *
 * Security & Plan Constraints:
 * - Auth header uses bare API key: `Authorization: <ONLINECOMPILER_API_KEY>` (no Bearer prefix).
 * - Never sends student names, emails, or Firebase UIDs to OnlineCompiler.io.
 * - Enforces documented Free Plan limits:
 *   - 100,000 runs / month
 *   - 4 concurrent runs (best-effort isolate guard + HTTP 429 Retry-After handling)
 *   - 60 submissions / minute
 *   - Max 32 tests per `/api/run-tests/` request
 *   - Max 100 KB source code, 5 MB input, 64 KB expected output
 */

export const ONLINECOMPILER_BASE_URL = "https://api.onlinecompiler.io";
export const MAX_SOURCE_CODE_BYTES = 100 * 1024;
export const MAX_TESTS_PER_REQUEST = 32;
export const MAX_EXPECTED_OUTPUT_BYTES = 64 * 1024;
export const MAX_INPUT_BYTES = 5 * 1024 * 1024;
export const DEFAULT_EXECUTION_TIMEOUT_MS = 20_000;

const COMPILERS_CACHE_TTL_MS = 15 * 60 * 1000;
const ISOLATE_MAX_CONCURRENT_RUNS = 4;
const ISOLATE_MAX_SUBMISSIONS_PER_MIN = 60;

let compilersCache = {
  items: null,
  byId: new Map(),
  expiresAtMs: 0
};

let activeIsolateExecutions = 0;
let isolateMinuteWindow = { count: 0, resetAtMs: 0 };

export function resetOnlineCompilerClientCachesForTests() {
  compilersCache = { items: null, byId: new Map(), expiresAtMs: 0 };
  activeIsolateExecutions = 0;
  isolateMinuteWindow = { count: 0, resetAtMs: 0 };
}

export class OnlineCompilerError extends Error {
  constructor(message, { statusCode = 502, code = "COMPILER_ERROR", retryAfterSec = null } = {}) {
    super(message);
    this.name = "OnlineCompilerError";
    this.statusCode = statusCode;
    this.code = code;
    this.retryAfterSec = retryAfterSec;
  }
}

/**
 * Maps an OnlineCompiler.io compiler ID / name to the closest Monaco Editor language mode.
 */
export function mapCompilerToMonacoLanguage(compilerId, compilerName = "") {
  const s = `${String(compilerId || "")} ${String(compilerName || "")}`.toLowerCase();
  if (/\btypescript\b|\bdeno\b|ts-/.test(s)) return "typescript";
  if (/\bjavascript\b|\bnodejs\b|node-/.test(s)) return "javascript";
  if (/\bpython\b|pypy|python-/.test(s)) return "python";
  if (/\bjava\b/.test(s) && !/javascript/.test(s)) return "java";
  if (/c\+\+|cpp|g\+\+|clang\+\+/.test(s)) return "cpp";
  if (/\bc#|csharp|dotnet/.test(s)) return "csharp";
  if (/\bgolang\b|\bgo\b|go-/.test(s)) return "go";
  if (/\brust\b|rustc|rust-/.test(s)) return "rust";
  if (/\bkotlin\b|kotlinc/.test(s)) return "kotlin";
  if (/\bswift\b/.test(s)) return "swift";
  if (/\bphp\b/.test(s)) return "php";
  if (/\bruby\b/.test(s)) return "ruby";
  if (/\bsql\b|sqlite|duckdb|postgres|mysql/.test(s)) return "sql";
  if (/\bc\b|\bgcc\b|clang-/.test(s)) return "c";
  return "plaintext";
}

function normalizeCompilerEntry(raw) {
  if (typeof raw === "string") {
    const id = raw.trim();
    if (!id) return null;
    return { id, name: id, monacoLanguage: mapCompilerToMonacoLanguage(id, id) };
  }
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw.id || raw.compiler || raw.slug || raw.name || "").trim();
  if (!id) return null;
  const name = String(raw.name || raw.label || raw.display_name || id).trim();
  const monacoLanguage = mapCompilerToMonacoLanguage(id, name);
  return {
    id,
    name,
    version: raw.version ? String(raw.version) : "",
    monacoLanguage
  };
}

function parseRetryAfterSeconds(headerVal) {
  if (!headerVal) return null;
  const num = Number(headerVal);
  if (Number.isFinite(num) && num > 0) return Math.ceil(num);
  const parsedDate = Date.parse(headerVal);
  if (!Number.isNaN(parsedDate)) {
    const diff = Math.ceil((parsedDate - Date.now()) / 1000);
    return diff > 0 ? diff : 1;
  }
  return null;
}

function acquireExecutionSlot(nowMs = Date.now()) {
  if (nowMs >= isolateMinuteWindow.resetAtMs) {
    isolateMinuteWindow = { count: 0, resetAtMs: nowMs + 60_000 };
  }
  if (isolateMinuteWindow.count >= ISOLATE_MAX_SUBMISSIONS_PER_MIN) {
    const retryAfterSec = Math.max(1, Math.ceil((isolateMinuteWindow.resetAtMs - nowMs) / 1000));
    throw new OnlineCompilerError(
      "Execution submission rate limit reached (60/min on Free Plan). Please wait before retrying.",
      { statusCode: 429, code: "COMPILER_RATE_LIMIT", retryAfterSec }
    );
  }
  if (activeIsolateExecutions >= ISOLATE_MAX_CONCURRENT_RUNS) {
    throw new OnlineCompilerError(
      "Maximum concurrent executions (4) are currently busy on the Free Plan. Please retry shortly.",
      { statusCode: 429, code: "COMPILER_CONCURRENCY_BUSY", retryAfterSec: 3 }
    );
  }
  activeIsolateExecutions += 1;
  isolateMinuteWindow.count += 1;
}

function releaseExecutionSlot() {
  activeIsolateExecutions = Math.max(0, activeIsolateExecutions - 1);
}

function utf8ByteLength(str) {
  return new TextEncoder().encode(String(str ?? "")).length;
}

export function validateSourceCodePayload(sourceCode) {
  if (typeof sourceCode !== "string" || !sourceCode.trim()) {
    throw new OnlineCompilerError("Source code cannot be empty.", {
      statusCode: 400,
      code: "EMPTY_SOURCE_CODE"
    });
  }
  if (utf8ByteLength(sourceCode) > MAX_SOURCE_CODE_BYTES) {
    throw new OnlineCompilerError("Source code exceeds the 100 KB Free Plan maximum limit.", {
      statusCode: 413,
      code: "SOURCE_TOO_LARGE"
    });
  }
}

function handleOnlineCompilerHttpError(resp, errorBodyText = "") {
  if (resp.status === 429) {
    const retryAfterSec = parseRetryAfterSeconds(resp.headers?.get?.("retry-after"));
    const isMonthlyExhausted = retryAfterSec === null && /month|quota|limit/i.test(errorBodyText);
    throw new OnlineCompilerError(
      isMonthlyExhausted
        ? "Monthly free execution quota exhausted (100,000 runs/month). Code preserved safely."
        : "Execution service is temporarily busy (Free Plan rate/concurrency limit). Please retry shortly.",
      {
        statusCode: 429,
        code: isMonthlyExhausted ? "MONTHLY_QUOTA_EXHAUSTED" : "COMPILER_BUSY",
        retryAfterSec: isMonthlyExhausted ? null : (retryAfterSec || 5)
      }
    );
  }

  if (resp.status === 503 || resp.status === 502 || resp.status === 504) {
    throw new OnlineCompilerError(
      "Code execution service is temporarily unavailable. Your code is preserved safely.",
      { statusCode: 503, code: "COMPILER_UNAVAILABLE", retryAfterSec: 5 }
    );
  }

  if (resp.status === 401 || resp.status === 403) {
    throw new OnlineCompilerError("Execution service authentication failed.", {
      statusCode: 502,
      code: "PROVIDER_AUTH_FAILED"
    });
  }

  throw new OnlineCompilerError(`Code execution failed (provider HTTP ${resp.status}).`, {
    statusCode: 502,
    code: "PROVIDER_ERROR"
  });
}

async function fetchWithTimeout(fetchFn, url, init, timeoutMs = DEFAULT_EXECUTION_TIMEOUT_MS) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timerId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetchFn(url, { ...init, ...(controller ? { signal: controller.signal } : {}) });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new OnlineCompilerError("Code execution request timed out. Please retry.", {
        statusCode: 504,
        code: "COMPILER_TIMEOUT",
        retryAfterSec: 3
      });
    }
    throw new OnlineCompilerError("Network error communicating with code execution service.", {
      statusCode: 503,
      code: "COMPILER_UNAVAILABLE",
      retryAfterSec: 5
    });
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

/**
 * Fetches active compilers from OnlineCompiler.io (`GET /api/compilers/`) with isolate caching.
 */
export async function getAvailableCompilers({
  apiKey,
  baseUrl = ONLINECOMPILER_BASE_URL,
  fetchFn = fetch,
  nowMs = Date.now(),
  forceRefresh = false
} = {}) {
  if (!forceRefresh && compilersCache.items && nowMs < compilersCache.expiresAtMs) {
    return { items: compilersCache.items, byId: compilersCache.byId };
  }

  if (!apiKey) {
    throw new OnlineCompilerError("Missing ONLINECOMPILER_API_KEY encrypted secret.", {
      statusCode: 500,
      code: "CONFIG_ERROR"
    });
  }

  const resp = await fetchWithTimeout(fetchFn, `${baseUrl}/api/compilers/`, {
    method: "GET",
    headers: {
      Authorization: apiKey,
      Accept: "application/json"
    }
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    handleOnlineCompilerHttpError(resp, errText);
  }

  const payload = await resp.json();
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.compilers)
      ? payload.compilers
      : Array.isArray(payload?.results)
        ? payload.results
        : [];

  const items = [];
  const byId = new Map();
  for (const raw of rawList) {
    const norm = normalizeCompilerEntry(raw);
    if (norm && !byId.has(norm.id)) {
      byId.set(norm.id, norm);
      items.push(norm);
    }
  }

  compilersCache = {
    items,
    byId,
    expiresAtMs: nowMs + COMPILERS_CACHE_TTL_MS
  };

  return { items, byId };
}

/**
 * Executes a single synchronous code run (`POST /api/run-code-sync/`) for student Run Code custom stdin tests.
 */
export async function runCodeSync({
  compiler,
  code,
  input = "",
  apiKey,
  baseUrl = ONLINECOMPILER_BASE_URL,
  fetchFn = fetch,
  nowMs = Date.now()
} = {}) {
  if (!apiKey) {
    throw new OnlineCompilerError("Missing ONLINECOMPILER_API_KEY secret.", { statusCode: 500, code: "CONFIG_ERROR" });
  }
  validateSourceCodePayload(code);
  if (utf8ByteLength(input) > MAX_INPUT_BYTES) {
    throw new OnlineCompilerError("Input exceeds 5 MB limit.", { statusCode: 413, code: "INPUT_TOO_LARGE" });
  }

  acquireExecutionSlot(nowMs);
  try {
    const resp = await fetchWithTimeout(fetchFn, `${baseUrl}/api/run-code-sync/`, {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        compiler: String(compiler),
        code,
        input: String(input ?? "")
      })
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      handleOnlineCompilerHttpError(resp, errText);
    }

    const raw = await resp.json();
    return normalizeSyncRunResult(raw);
  } finally {
    releaseExecutionSlot();
  }
}

export function normalizeSyncRunResult(raw = {}) {
  const stdout = String(raw.output ?? raw.stdout ?? "");
  const stderr = String(raw.error ?? raw.stderr ?? "");
  const compileOutput = String(raw.compile_error ?? raw.compile_output ?? raw.compilation_error ?? "");
  const rawStatus = String(raw.status ?? "").trim();
  const exitCode = typeof raw.exit_code === "number" ? raw.exit_code : raw.exit_code != null ? Number(raw.exit_code) : 0;
  const timeSec =
    typeof raw.time === "number"
      ? raw.time
      : typeof raw.execution_time === "number"
        ? raw.execution_time
        : Number(raw.time || 0) || 0;
  const memoryKb = typeof raw.memory === "number" ? raw.memory : Number(raw.memory || 0) || 0;

  let status = rawStatus || "Success";
  if (compileOutput || /compil/i.test(rawStatus)) status = "Compilation Error";
  else if (/time\s*limit|timeout|tle/i.test(rawStatus)) status = "Time Limit Exceeded";
  else if ((exitCode !== 0 && !Number.isNaN(exitCode)) || (stderr && !stdout)) status = rawStatus || "Runtime Error";

  return {
    status,
    stdout,
    stderr,
    compileOutput,
    exitCode: Number.isNaN(exitCode) ? 0 : exitCode,
    executionTimeSec: timeSec,
    memoryKb
  };
}

/**
 * Executes test-case judging (`POST /api/run-tests/`) enforcing max 32 tests & Free Plan constraints.
 */
export async function runTestsJudge({
  compiler,
  code,
  tests,
  apiKey,
  baseUrl = ONLINECOMPILER_BASE_URL,
  fetchFn = fetch,
  nowMs = Date.now()
} = {}) {
  if (!apiKey) {
    throw new OnlineCompilerError("Missing ONLINECOMPILER_API_KEY secret.", { statusCode: 500, code: "CONFIG_ERROR" });
  }
  validateSourceCodePayload(code);
  if (!Array.isArray(tests) || tests.length === 0) {
    throw new OnlineCompilerError("At least 1 test case is required.", { statusCode: 400, code: "NO_TESTS" });
  }
  if (tests.length > MAX_TESTS_PER_REQUEST) {
    throw new OnlineCompilerError(
      `Test case count (${tests.length}) exceeds OnlineCompiler.io Free Plan limit of ${MAX_TESTS_PER_REQUEST} tests per request.`,
      { statusCode: 400, code: "TOO_MANY_TESTS" }
    );
  }

  const sanitizedTests = tests.map((t, i) => {
    const input = String(t.input ?? "");
    const expectedOutput = String(t.expectedOutput ?? t.expected_output ?? "");
    if (utf8ByteLength(input) > MAX_INPUT_BYTES) {
      throw new OnlineCompilerError(`Test #${i + 1} input exceeds 5 MB limit.`, { statusCode: 400, code: "INPUT_TOO_LARGE" });
    }
    if (utf8ByteLength(expectedOutput) > MAX_EXPECTED_OUTPUT_BYTES) {
      throw new OnlineCompilerError(`Test #${i + 1} expected output exceeds 64 KB limit.`, {
        statusCode: 400,
        code: "EXPECTED_OUTPUT_TOO_LARGE"
      });
    }
    const weight = typeof t.weight === "number" && Number.isFinite(t.weight) && t.weight > 0 ? t.weight : 1;
    return {
      input,
      expected_output: expectedOutput,
      hidden: Boolean(t.hidden),
      weight
    };
  });

  acquireExecutionSlot(nowMs);
  try {
    const resp = await fetchWithTimeout(fetchFn, `${baseUrl}/api/run-tests/`, {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        compiler: String(compiler),
        code,
        tests: sanitizedTests
      })
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      handleOnlineCompilerHttpError(resp, errText);
    }

    return await resp.json();
  } finally {
    releaseExecutionSlot();
  }
}
