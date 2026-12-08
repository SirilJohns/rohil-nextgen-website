/**
 * Cloud Firestore REST API v1 client for Cloudflare Workers.
 * Supports atomic transactions via `beginTransaction`, `batchGet`, `commit`
 * (with `updateMask`, `updateTransforms`, and `currentDocument` precondition), and `rollback`.
 */

export class FirestoreConflictError extends Error {
  constructor(message) {
    super(message);
    this.name = "FirestoreConflictError";
    this.statusCode = 409;
    this.code = "TRANSACTION_CONFLICT";
  }
}

export class FirestoreRequestError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = "FirestoreRequestError";
    this.statusCode = statusCode;
  }
}

export function buildDocumentPath(projectId, databaseId = "(default)", collectionName, docId) {
  return `projects/${projectId}/databases/${databaseId}/documents/${collectionName}/${docId}`;
}

export function extractDocIdFromPath(docPath) {
  const parts = String(docPath || "").split("/");
  return parts[parts.length - 1] || "";
}

function buildDocumentsBaseUrl(projectId, databaseId = "(default)") {
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents`;
}

export function decodeFirestoreValue(val) {
  if (!val || typeof val !== "object") return undefined;
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return Boolean(val.booleanValue);
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("stringValue" in val) return String(val.stringValue);
  if ("timestampValue" in val) return String(val.timestampValue);
  if ("arrayValue" in val) {
    const values = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
    return values.map(decodeFirestoreValue);
  }
  if ("mapValue" in val) {
    const out = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

export function decodeFirestoreFields(fieldsObj) {
  if (!fieldsObj || typeof fieldsObj !== "object") return {};
  const result = {};
  for (const [k, v] of Object.entries(fieldsObj)) {
    result[k] = decodeFirestoreValue(v);
  }
  return result;
}

export function encodeFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(encodeFirestoreValue) } };
  }
  if (typeof val === "object") {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      fields[k] = encodeFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export async function beginTransaction(projectId, databaseId, accessToken, fetchFn = fetch) {
  const url = `${buildDocumentsBaseUrl(projectId, databaseId)}:beginTransaction`;
  const resp = await fetchFn(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ options: { readWrite: {} } })
  });

  if (!resp.ok) {
    throw new FirestoreRequestError(`Firestore beginTransaction failed (${resp.status}).`, 502);
  }
  const data = await resp.json();
  if (!data?.transaction) {
    throw new FirestoreRequestError("Firestore beginTransaction response missing transaction token.", 502);
  }
  return data.transaction;
}

/**
 * Fetches multiple document paths in a single subrequest (`batchGet`), preserving transaction snapshot isolation.
 */
export async function batchGetDocuments(
  projectId,
  databaseId,
  docPaths,
  transaction,
  accessToken,
  fetchFn = fetch
) {
  const out = new Map();
  if (!docPaths.length) return out;

  const url = `${buildDocumentsBaseUrl(projectId, databaseId)}:batchGet`;
  const body = { documents: docPaths };
  if (transaction) body.transaction = transaction;

  const resp = await fetchFn(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!resp.ok) {
    throw new FirestoreRequestError(`Firestore batchGet failed (${resp.status}).`, 502);
  }

  const items = await resp.json();
  if (Array.isArray(items)) {
    for (const entry of items) {
      if (entry?.found?.name) {
        out.set(entry.found.name, {
          name: entry.found.name,
          updateTime: entry.found.updateTime || null,
          data: decodeFirestoreFields(entry.found.fields)
        });
      } else if (entry?.missing) {
        out.set(entry.missing, null);
      }
    }
  }
  return out;
}

/**
 * Atomically updates only evaluated fields on an attempt document and applies server REQUEST_TIME to `evaluatedAt`.
 */
export async function commitEvaluationWrite(
  projectId,
  databaseId,
  transaction,
  attemptPath,
  expectedUpdateTime,
  evaluation,
  accessToken,
  fetchFn = fetch
) {
  const url = `${buildDocumentsBaseUrl(projectId, databaseId)}:commit`;

  const fieldsToUpdate = {
    status: encodeFirestoreValue("evaluated"),
    score: encodeFirestoreValue(evaluation.score),
    maxScore: encodeFirestoreValue(evaluation.maxScore),
    percentage: encodeFirestoreValue(evaluation.percentage),
    correctCount: encodeFirestoreValue(evaluation.correctCount),
    incorrectCount: encodeFirestoreValue(evaluation.incorrectCount),
    answeredCount: encodeFirestoreValue(evaluation.answeredCount),
    unansweredCount: encodeFirestoreValue(evaluation.unansweredCount),
    totalQuestions: encodeFirestoreValue(evaluation.totalQuestions),
    durationSeconds: encodeFirestoreValue(evaluation.durationSeconds)
  };

  const writeOp = {
    update: {
      name: attemptPath,
      fields: fieldsToUpdate
    },
    updateMask: {
      fieldPaths: Object.keys(fieldsToUpdate)
    },
    updateTransforms: [
      {
        fieldPath: "evaluatedAt",
        setToServerValue: "REQUEST_TIME"
      }
    ],
    currentDocument: expectedUpdateTime ? { updateTime: expectedUpdateTime } : { exists: true }
  };

  const resp = await fetchFn(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      transaction,
      writes: [writeOp]
    })
  });

  if (resp.status === 409) {
    throw new FirestoreConflictError("Concurrent update conflict during assessment commit.");
  }

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    if (/ABORTED|FAILED_PRECONDITION/i.test(errText)) {
      throw new FirestoreConflictError("Firestore transaction contention detected.");
    }
    throw new FirestoreRequestError(`Firestore commit failed (${resp.status}).`, 502);
  }

  return resp.json();
}

export async function rollbackTransaction(projectId, databaseId, transaction, accessToken, fetchFn = fetch) {
  if (!transaction) return;
  const url = `${buildDocumentsBaseUrl(projectId, databaseId)}:rollback`;
  await fetchFn(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ transaction })
  }).catch(() => {});
}

/**
 * Generic atomic commit helper supporting multiple document updates/deletes + REQUEST_TIME transforms
 * inside an active Firestore REST transaction.
 */
export async function commitTransactionWrites(
  projectId,
  databaseId,
  transaction,
  writes,
  accessToken,
  fetchFn = fetch
) {
  const url = `${buildDocumentsBaseUrl(projectId, databaseId)}:commit`;
  const resp = await fetchFn(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ transaction, writes })
  });

  if (resp.status === 409) {
    throw new FirestoreConflictError("Concurrent update conflict during Firestore commit.");
  }
  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    if (/ABORTED|FAILED_PRECONDITION/i.test(errText)) {
      throw new FirestoreConflictError("Firestore transaction contention detected.");
    }
    throw new FirestoreRequestError(`Firestore commit failed (${resp.status}).`, 502);
  }
  return resp.json();
}

export function buildUpsertWriteOp(docPath, plainFields, { expectedUpdateTime = null, serverTimeFields = [], requireMissing = false } = {}) {
  const fields = {};
  for (const [k, v] of Object.entries(plainFields)) {
    fields[k] = encodeFirestoreValue(v);
  }

  const writeOp = {
    update: { name: docPath, fields },
    updateMask: { fieldPaths: Object.keys(fields) }
  };

  if (serverTimeFields.length > 0) {
    writeOp.updateTransforms = serverTimeFields.map((fieldPath) => ({
      fieldPath,
      setToServerValue: "REQUEST_TIME"
    }));
  }

  if (requireMissing) {
    writeOp.currentDocument = { exists: false };
  } else if (expectedUpdateTime) {
    writeOp.currentDocument = { updateTime: expectedUpdateTime };
  }

  return writeOp;
}

export function buildDeleteWriteOp(docPath) {
  return { delete: docPath };
}
