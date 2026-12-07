/**
 * Cloudflare Workers-compatible Google Service Account OAuth2 client.
 * Exchanges an RS256 Service Account JWT assertion for a short-lived datastore access token
 * and caches both the imported CryptoKey and OAuth token in isolate memory to stay well
 * within Cloudflare Workers Free plan CPU and subrequest limits.
 */

const GOOGLE_TOKEN_URI = "https://oauth2.googleapis.com/token";
const DATASTORE_SCOPE = "https://www.googleapis.com/auth/datastore";
const TOKEN_REFRESH_BUFFER_SEC = 300;

let cachedSigningKey = {
  keyPemHash: "",
  cryptoKey: null
};

let cachedOAuthToken = {
  cacheKey: "",
  accessToken: "",
  expiresAtSec: 0
};

let inFlightTokenPromise = null;

export function resetGoogleAuthCacheForTests() {
  cachedSigningKey = { keyPemHash: "", cryptoKey: null };
  cachedOAuthToken = { cacheKey: "", accessToken: "", expiresAtSec: 0 };
  inFlightTokenPromise = null;
}

function encodeBase64Url(inputBytesOrStr) {
  const bytes =
    typeof inputBytesOrStr === "string" ? new TextEncoder().encode(inputBytesOrStr) : new Uint8Array(inputBytesOrStr);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function pemToPkcs8ArrayBuffer(pem) {
  const clean = String(pem || "")
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  if (!clean) {
    throw new Error("Service account private_key is missing or invalid PEM format.");
  }
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function importServiceAccountPrivateKey(privateKeyPem) {
  if (cachedSigningKey.cryptoKey && cachedSigningKey.keyPemHash === privateKeyPem.slice(0, 64) + privateKeyPem.length) {
    return cachedSigningKey.cryptoKey;
  }
  const pkcs8 = pemToPkcs8ArrayBuffer(privateKeyPem);
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    pkcs8,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  cachedSigningKey = {
    keyPemHash: privateKeyPem.slice(0, 64) + privateKeyPem.length,
    cryptoKey
  };
  return cryptoKey;
}

export function parseServiceAccountSecret(rawJson) {
  if (!rawJson || typeof rawJson !== "string") {
    throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON encrypted secret.");
  }
  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Invalid JSON in FIREBASE_SERVICE_ACCOUNT_JSON.");
  }
  if (!parsed?.client_email || !parsed?.private_key) {
    throw new Error("Service account secret must include client_email and private_key.");
  }
  return parsed;
}

/**
 * Returns a cached Google OAuth2 access token scoped to Cloud Firestore (`datastore`).
 */
export async function getGoogleAccessToken(
  serviceAccountJson,
  { fetchFn = fetch, nowMs = Date.now() } = {}
) {
  const sa = parseServiceAccountSecret(serviceAccountJson);
  const nowSec = Math.floor(nowMs / 1000);
  const cacheKey = `${sa.client_email}:${sa.project_id || ""}`;

  if (
    cachedOAuthToken.accessToken &&
    cachedOAuthToken.cacheKey === cacheKey &&
    nowSec < cachedOAuthToken.expiresAtSec - TOKEN_REFRESH_BUFFER_SEC
  ) {
    return cachedOAuthToken.accessToken;
  }

  if (inFlightTokenPromise) {
    return inFlightTokenPromise;
  }

  inFlightTokenPromise = (async () => {
    const tokenUri = sa.token_uri || GOOGLE_TOKEN_URI;
    const cryptoKey = await importServiceAccountPrivateKey(sa.private_key);

    const header = encodeBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claims = encodeBase64Url(
      JSON.stringify({
        iss: sa.client_email,
        sub: sa.client_email,
        aud: tokenUri,
        scope: DATASTORE_SCOPE,
        iat: nowSec,
        exp: nowSec + 3600
      })
    );
    const signingInput = `${header}.${claims}`;
    const signature = await crypto.subtle.sign(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      new TextEncoder().encode(signingInput)
    );
    const assertion = `${signingInput}.${encodeBase64Url(signature)}`;

    const body = new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    });

    const resp = await fetchFn(tokenUri, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString()
    });

    if (!resp.ok) {
      throw new Error(`Google OAuth token exchange failed (${resp.status}).`);
    }

    const tokenData = await resp.json();
    if (!tokenData?.access_token) {
      throw new Error("Google OAuth response missing access_token.");
    }

    const expiresIn = Number(tokenData.expires_in) || 3600;
    cachedOAuthToken = {
      cacheKey,
      accessToken: tokenData.access_token,
      expiresAtSec: nowSec + expiresIn
    };
    return tokenData.access_token;
  })();

  try {
    return await inFlightTokenPromise;
  } finally {
    inFlightTokenPromise = null;
  }
}
