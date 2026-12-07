/**
 * Shared client helper for calling the Rohil NextGen Assessment Evaluator Cloudflare Worker.
 * Never embeds credentials, admin keys, or answer keys.
 */

const DEFAULT_TIMEOUT_MS = 15_000;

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
 * Calls `POST /evaluate` on the Cloudflare Worker with `{ attemptId }` and the user's Firebase ID token.
 * @param {string} attemptId
 * @param {string} idToken
 * @param {{ fetchFn?: typeof fetch, endpoint?: string, timeoutMs?: number }} [options]
 */
export async function requestAttemptEvaluation(attemptId, idToken, options = {}) {
  const cleanId = String(attemptId || "").trim();
  if (!cleanId) {
    const err = new Error("Missing attemptId for evaluation.");
    err.code = "INVALID_ATTEMPT_ID";
    throw err;
  }
  if (!idToken) {
    const err = new Error("Missing Firebase ID token for evaluation.");
    err.code = "MISSING_ID_TOKEN";
    throw err;
  }

  const endpoint = String(options.endpoint ?? getEvaluatorEndpoint()).trim();
  if (!endpoint) {
    const err = new Error(
      "Automatic evaluator endpoint is not configured yet. Your submission is safely saved as Pending Evaluation."
    );
    err.code = "EVALUATOR_NOT_CONFIGURED";
    throw err;
  }

  const fetchImpl = options.fetchFn || fetch;
  const timeoutMs = Number(options.timeoutMs) || DEFAULT_TIMEOUT_MS;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timerId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const resp = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`
      },
      body: JSON.stringify({ attemptId: cleanId }),
      ...(controller ? { signal: controller.signal } : {})
    });

    let data = null;
    try {
      data = await resp.json();
    } catch {
      data = null;
    }

    if (!resp.ok || !data?.ok) {
      const err = new Error(data?.error || `Evaluation request failed (HTTP ${resp.status}).`);
      err.code = data?.code || `HTTP_${resp.status}`;
      err.status = resp.status;
      throw err;
    }

    return data;
  } catch (err) {
    if (err?.name === "AbortError") {
      const timeoutErr = new Error("Evaluation request timed out. Please click Retry Evaluation.");
      timeoutErr.code = "EVALUATION_TIMEOUT";
      throw timeoutErr;
    }
    throw err;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}
