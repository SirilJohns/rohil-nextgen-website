/**
 * Cloudflare Workers-compatible Firebase ID Token verifier using native WebCrypto (RS256)
 * and Google's official Secure Token JWKS endpoint, respecting HTTP Cache-Control headers.
 */

const FIREBASE_JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const MAX_CLOCK_SKEW_SEC = 300;
const MIN_REFRESH_COOLDOWN_MS = 15_000;

let jwksCache = {
  keysByKid: new Map(),
  cryptoKeysByKid: new Map(),
  expiresAtMs: 0,
  lastFetchedAtMs: 0
};

export function resetFirebaseJwksCacheForTests() {
  jwksCache = {
    keysByKid: new Map(),
    cryptoKeysByKid: new Map(),
    expiresAtMs: 0,
    lastFetchedAtMs: 0
  };
}

export class AuthVerificationError extends Error {
  constructor(message, statusCode = 401, code = "UNAUTHORIZED") {
    super(message);
    this.name = "AuthVerificationError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function decodeBase64UrlToUint8Array(b64url) {
  const clean = String(b64url || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = clean.length % 4 === 0 ? "" : "=".repeat(4 - (clean.length % 4));
  const binary = atob(clean + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function decodeBase64UrlJson(b64url) {
  try {
    const bytes = decodeBase64UrlToUint8Array(b64url);
    const jsonStr = new TextDecoder().decode(bytes);
    return JSON.parse(jsonStr);
  } catch {
    throw new AuthVerificationError("Malformed JWT token encoding.", 401, "INVALID_TOKEN");
  }
}

function parseCacheControlMaxAge(headerValue) {
  if (!headerValue) return 3600;
  const match = String(headerValue).match(/max-age=(\d+)/i);
  if (!match) return 3600;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3600;
}

async function getFirebasePublicKey(kid, { fetchFn = fetch, nowMs = Date.now() } = {}) {
  if (!kid || typeof kid !== "string") {
    throw new AuthVerificationError("Token header missing key ID (kid).", 401, "INVALID_TOKEN");
  }

  const cacheValid = nowMs < jwksCache.expiresAtMs;
  if (cacheValid && jwksCache.cryptoKeysByKid.has(kid)) {
    return jwksCache.cryptoKeysByKid.get(kid);
  }

  // Only bypass cache for an unknown kid if cooldown elapsed (prevents JWKS amplification)
  const canRefresh = !cacheValid || nowMs - jwksCache.lastFetchedAtMs >= MIN_REFRESH_COOLDOWN_MS;
  if (canRefresh) {
    const resp = await fetchFn(FIREBASE_JWKS_URL, {
      method: "GET",
      headers: { Accept: "application/json" }
    });
    if (!resp.ok) {
      throw new AuthVerificationError("Unable to retrieve Firebase signing certificates.", 503, "CERTS_UNAVAILABLE");
    }

    const body = await resp.json();
    const keys = Array.isArray(body?.keys) ? body.keys : [];
    const maxAgeSec = parseCacheControlMaxAge(resp.headers?.get?.("cache-control"));

    const nextKeysByKid = new Map();
    const nextCryptoKeysByKid = new Map();
    for (const jwk of keys) {
      if (jwk?.kid && jwk.kty === "RSA" && (!jwk.alg || jwk.alg === "RS256")) {
        nextKeysByKid.set(jwk.kid, jwk);
      }
    }

    jwksCache = {
      keysByKid: nextKeysByKid,
      cryptoKeysByKid: nextCryptoKeysByKid,
      expiresAtMs: nowMs + maxAgeSec * 1000,
      lastFetchedAtMs: nowMs
    };
  }

  if (jwksCache.cryptoKeysByKid.has(kid)) {
    return jwksCache.cryptoKeysByKid.get(kid);
  }

  const jwk = jwksCache.keysByKid.get(kid);
  if (!jwk) {
    throw new AuthVerificationError("Signing certificate not found for token key ID.", 401, "UNKNOWN_KID");
  }

  const cryptoKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  jwksCache.cryptoKeysByKid.set(kid, cryptoKey);
  return cryptoKey;
}

/**
 * Verifies a Firebase ID token against all Firebase specification requirements.
 * Never logs token contents or trusts client-supplied UIDs outside the signed JWT.
 */
export async function verifyFirebaseIdToken(
  token,
  { projectId, fetchFn = fetch, nowMs = Date.now() } = {}
) {
  if (!projectId) {
    throw new AuthVerificationError("Server configuration missing FIREBASE_PROJECT_ID.", 500, "CONFIG_ERROR");
  }
  if (!token || typeof token !== "string") {
    throw new AuthVerificationError("Missing Firebase ID token.", 401, "MISSING_TOKEN");
  }

  const parts = token.trim().split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new AuthVerificationError("Invalid JWT structure.", 401, "INVALID_TOKEN");
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlJson(headerB64);
  const payload = decodeBase64UrlJson(payloadB64);

  if (header?.alg !== "RS256") {
    throw new AuthVerificationError("Unsupported token algorithm.", 401, "INVALID_ALG");
  }
  if (!header?.kid || typeof header.kid !== "string") {
    throw new AuthVerificationError("Token missing key identifier.", 401, "MISSING_KID");
  }

  const nowSec = Math.floor(nowMs / 1000);
  const exp = payload?.exp;
  const iat = payload?.iat;
  const authTime = payload?.auth_time;
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  if (typeof exp !== "number" || !Number.isFinite(exp) || exp <= nowSec) {
    throw new AuthVerificationError("Firebase ID token has expired.", 401, "TOKEN_EXPIRED");
  }
  if (typeof iat !== "number" || !Number.isFinite(iat) || iat > nowSec + MAX_CLOCK_SKEW_SEC) {
    throw new AuthVerificationError("Invalid token issued-at timestamp.", 401, "INVALID_IAT");
  }
  if (typeof authTime !== "number" || !Number.isFinite(authTime) || authTime > nowSec + MAX_CLOCK_SKEW_SEC) {
    throw new AuthVerificationError("Invalid token authentication timestamp.", 401, "INVALID_AUTH_TIME");
  }
  if (payload?.aud !== projectId) {
    throw new AuthVerificationError("Token audience does not match project.", 401, "INVALID_AUDIENCE");
  }
  if (payload?.iss !== expectedIssuer) {
    throw new AuthVerificationError("Token issuer does not match project.", 401, "INVALID_ISSUER");
  }
  if (typeof payload?.sub !== "string" || payload.sub.trim().length === 0 || payload.sub.length > 128) {
    throw new AuthVerificationError("Token subject UID is missing or invalid.", 401, "INVALID_SUB");
  }

  const publicKey = await getFirebasePublicKey(header.kid, { fetchFn, nowMs });
  const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signatureBytes = decodeBase64UrlToUint8Array(sigB64);

  const isValidSig = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signatureBytes, signingInput);
  if (!isValidSig) {
    throw new AuthVerificationError("Invalid Firebase ID token signature.", 401, "INVALID_SIGNATURE");
  }

  return {
    uid: payload.sub.trim(),
    email: typeof payload.email === "string" ? payload.email : "",
    isAdmin: payload.admin === true,
    authTime,
    exp
  };
}
