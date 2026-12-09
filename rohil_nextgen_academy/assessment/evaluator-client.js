/**
 * Shared client helper for calling the Rohil NextGen Assessment Evaluator Cloudflare Worker
 * (`/evaluate`, `/code/compilers`, `/code/run`, `/code/submit`).
 * Never embeds credentials, admin keys, provider API keys, or answer keys.
 */

const DEFAULT_TIMEOUT_MS = 20_000;

/**
 * Resolves the configured Cloudflare Worker `/evaluate` endpoint URL from page metadata
 * or `window.ROHIL_ASSESSMENT_CONFIG.evaluatorEndpoint` without hardcoding fake URLs.
 * @returns {string}
 */
export function getEvaluatorEndpoint() {
  if (typeof window !== "undefined" && typeof window.ROHIL_ASSESSMENT_CONFIG?.evaluatorEndpoint === "string") {
    return window.ROHIL_ASSESSMENT_CONFIG.evaluatorEndpoint.trim();
  }
  if (typeof document !== "undefined") {
    const meta = document.querySelector?.('meta[name="rn-evaluator-endpoint"]');
    const content = meta?.getAttribute?.("content");
    if (typeof content === "string") return content.trim();
  }
  return "";
}

/**
 * Derives a Worker route URL sharing the same origin/base as `/evaluate`.
 */
export function buildWorkerRouteUrl(routePath, baseOverride = "") {
  const endpoint = String(baseOverride || getEvaluatorEndpoint()).trim();
  if (!endpoint) return "";
  const cleanBase = endpoint.replace(/\/evaluate\/?$/, "");
  const cleanRoute = routePath.startsWith("/") ? routePath : `/${routePath}`;
  return `${cleanBase}${cleanRoute}`;
}

async function callWorkerApi(routeUrl, { method = "POST", idToken, body = null, fetchFn = fetch, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  if (!idToken) {
    const err = new Error("Missing Firebase ID token.");
    err.code = "MISSING_ID_TOKEN";
    throw err;
  }
  if (!routeUrl) {
    const err = new Error("Assessment evaluator Worker URL is not configured yet.");
    err.code = "EVALUATOR_NOT_CONFIGURED";
    throw err;
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timerId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const init = {
      method,
      headers: {
        Authorization: `Bearer ${idToken}`,
        ...(body !== null ? { "Content-Type": "application/json" } : {})
      },
      ...(body !== null ? { body: JSON.stringify(body) } : {}),
      ...(controller ? { signal: controller.signal } : {})
    };

    const resp = await fetchFn(routeUrl, init);
    let data = null;
    try {
      data = await resp.json();
    } catch {
      data = null;
    }

    if (!resp.ok || !data?.ok) {
      const retryHeader = resp.headers?.get?.("Retry-After");
      const retryAfterSec =
        typeof data?.retryAfterSec === "number"
          ? data.retryAfterSec
          : retryHeader && Number.isFinite(Number(retryHeader))
            ? Number(retryHeader)
            : null;
      const err = new Error(data?.error || `Worker request failed (HTTP ${resp.status}).`);
      err.code = data?.code || `HTTP_${resp.status}`;
      err.status = resp.status;
      err.retryAfterSec = retryAfterSec;
      throw err;
    }

    return data;
  } catch (err) {
    if (err?.name === "AbortError") {
      const timeoutErr = new Error("Request timed out waiting for the execution service. Your work is preserved safely.");
      timeoutErr.code = "EVALUATION_TIMEOUT";
      timeoutErr.retryAfterSec = 3;
      throw timeoutErr;
    }
    throw err;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

export async function requestAttemptEvaluation(attemptId, idToken, options = {}) {
  const cleanId = String(attemptId || "").trim();
  if (!cleanId) {
    const err = new Error("Missing attemptId for evaluation.");
    err.code = "INVALID_ATTEMPT_ID";
    throw err;
  }
  const url = String(options.endpoint ?? getEvaluatorEndpoint()).trim();
  return callWorkerApi(url, {
    method: "POST",
    idToken,
    body: { attemptId: cleanId },
    fetchFn: options.fetchFn,
    timeoutMs: options.timeoutMs
  });
}

export async function fetchSupportedCompilers(idToken, questionId = "", options = {}) {
  const baseUrl = buildWorkerRouteUrl("/code/compilers", options.endpoint);
  if (!baseUrl) {
    const err = new Error("Coding compiler service endpoint is not configured yet.");
    err.code = "EVALUATOR_NOT_CONFIGURED";
    throw err;
  }
  const url = questionId ? `${baseUrl}?questionId=${encodeURIComponent(questionId)}` : baseUrl;
  return callWorkerApi(url, {
    method: "GET",
    idToken,
    body: null,
    fetchFn: options.fetchFn,
    timeoutMs: options.timeoutMs
  });
}

export async function runCodingSandbox(payload, idToken, options = {}) {
  const url = buildWorkerRouteUrl("/code/run", options.endpoint);
  return callWorkerApi(url, {
    method: "POST",
    idToken,
    body: {
      codingQuestionId: payload.codingQuestionId,
      compiler: payload.compiler,
      sourceCode: payload.sourceCode,
      ...(typeof payload.customInput === "string" ? { customInput: payload.customInput } : {})
    },
    fetchFn: options.fetchFn,
    timeoutMs: options.timeoutMs || 25_000
  });
}

export async function submitCodingSolution(payload, idToken, options = {}) {
  const url = buildWorkerRouteUrl("/code/submit", options.endpoint);
  return callWorkerApi(url, {
    method: "POST",
    idToken,
    body: {
      attemptId: payload.attemptId,
      codingQuestionId: payload.codingQuestionId,
      compiler: payload.compiler,
      sourceCode: payload.sourceCode
    },
    fetchFn: options.fetchFn,
    timeoutMs: options.timeoutMs || 25_000
  });
}

export async function fetchAttemptReview(attemptId, idToken, options = {}) {
  const cleanId = String(attemptId || "").trim();
  if (!cleanId) {
    const err = new Error("Missing attemptId for answer review.");
    err.code = "INVALID_ATTEMPT_ID";
    throw err;
  }
  const baseUrl = buildWorkerRouteUrl("/review", options.endpoint);
  if (!baseUrl) {
    const err = new Error("Assessment review service endpoint is not configured yet.");
    err.code = "EVALUATOR_NOT_CONFIGURED";
    throw err;
  }
  return callWorkerApi(`${baseUrl}?attemptId=${encodeURIComponent(cleanId)}`, {
    method: "GET",
    idToken,
    body: null,
    fetchFn: options.fetchFn,
    timeoutMs: options.timeoutMs || DEFAULT_TIMEOUT_MS
  });
}
