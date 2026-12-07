/**
 * Authoritative MCQ evaluation rules shared with unit tests.
 * Validates question IDs, courseId, level, option bounds (0..3), and server marks.
 */

const VALID_LEVELS = new Set(["basic", "intermediate", "advanced"]);

/**
 * Checks whether an attempt document has already been evaluated.
 * @param {Record<string, any> | null | undefined} attempt
 * @returns {boolean}
 */
export function isAlreadyEvaluated(attempt) {
  if (!attempt || typeof attempt !== "object") return false;
  if (attempt.status === "evaluated") return true;
  if (typeof attempt.score === "number") return true;
  if (attempt.evaluatedAt !== undefined && attempt.evaluatedAt !== null) return true;
  return false;
}

/**
 * Resolves authoritative positive marks from trusted Firestore documents only.
 * @param {Record<string, any> | null | undefined} questionDoc
 * @param {Record<string, any> | null | undefined} keyDoc
 * @returns {number}
 */
export function resolveQuestionMarks(questionDoc, keyDoc) {
  for (const val of [questionDoc?.marks, keyDoc?.marks]) {
    if (typeof val === "number" && Number.isFinite(val) && val > 0) {
      return val;
    }
  }
  return 1;
}

/**
 * Normalizes a submitted answer option (`0..3`) or returns `null` if unanswered.
 * Out-of-range or non-integer values return `"invalid"` (counted as answered + incorrect).
 */
export function parseSubmittedOption(rawVal) {
  if (rawVal === undefined || rawVal === null || rawVal === "") {
    return null;
  }
  const num = typeof rawVal === "number" ? rawVal : Number(rawVal);
  if (Number.isInteger(num) && num >= 0 && num <= 3) {
    return num;
  }
  return "invalid";
}

/**
 * Evaluates a submitted attempt strictly using Firestore `questions` and `questionKeys`.
 * Rejects duplicate question IDs, missing docs, and cross-course / cross-level questions.
 *
 * @param {Record<string, any>} attempt
 * @param {Map<string, Record<string, any>>} keyDocsById
 * @param {Map<string, Record<string, any>>} questionDocsById
 * @param {{ requireQuestionDoc?: boolean }} [options]
 */
export function evaluateSubmittedAttempt(
  attempt,
  keyDocsById,
  questionDocsById = new Map(),
  { requireQuestionDoc = true } = {}
) {
  if (!attempt || typeof attempt !== "object") {
    throw new Error("Missing assessment attempt payload.");
  }

  const courseId = String(attempt.courseId || "").trim();
  const level = String(attempt.level || "").trim().toLowerCase();
  if (!courseId || !VALID_LEVELS.has(level)) {
    throw new Error(`Invalid courseId ("${courseId}") or level ("${level}") on attempt.`);
  }

  const rawQuestionIds = Array.isArray(attempt.questionIds) ? attempt.questionIds : [];
  const seen = new Set();
  const uniqueQuestionIds = [];
  for (const rawId of rawQuestionIds) {
    const id = String(rawId || "").trim();
    if (id && !seen.has(id)) {
      seen.add(id);
      uniqueQuestionIds.push(id);
    }
  }

  const answersMap =
    attempt.answers && typeof attempt.answers === "object" && !Array.isArray(attempt.answers)
      ? attempt.answers
      : {};

  let totalQuestions = 0;
  let answeredCount = 0;
  let unansweredCount = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let score = 0;
  let maxScore = 0;
  const rejectedQuestionIds = [];

  for (const qId of uniqueQuestionIds) {
    const keyDoc = keyDocsById.get(qId) || null;
    const questionDoc = questionDocsById.get(qId) || null;

    if (!keyDoc || (requireQuestionDoc && !questionDoc)) {
      rejectedQuestionIds.push(qId);
      continue;
    }

    if (String(keyDoc.courseId || "").trim() !== courseId || String(keyDoc.level || "").trim().toLowerCase() !== level) {
      rejectedQuestionIds.push(qId);
      continue;
    }

    if (questionDoc) {
      if (
        String(questionDoc.courseId || "").trim() !== courseId ||
        String(questionDoc.level || "").trim().toLowerCase() !== level ||
        !Array.isArray(questionDoc.options) ||
        questionDoc.options.length !== 4
      ) {
        rejectedQuestionIds.push(qId);
        continue;
      }
    }

    const correctIndex = Number(keyDoc.correctIndex);
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
      rejectedQuestionIds.push(qId);
      continue;
    }

    const marks = resolveQuestionMarks(questionDoc, keyDoc);
    totalQuestions += 1;
    maxScore += marks;

    const rawAnswer = Object.prototype.hasOwnProperty.call(answersMap, qId) ? answersMap[qId] : undefined;
    const parsedAnswer = parseSubmittedOption(rawAnswer);

    if (parsedAnswer === null) {
      unansweredCount += 1;
    } else if (parsedAnswer === correctIndex) {
      answeredCount += 1;
      correctCount += 1;
      score += marks;
    } else {
      answeredCount += 1;
      incorrectCount += 1;
    }
  }

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 10000) / 100 : 0;
  const durationSeconds =
    typeof attempt.durationSeconds === "number" && Number.isFinite(attempt.durationSeconds) && attempt.durationSeconds >= 0
      ? Math.round(attempt.durationSeconds)
      : 0;

  return {
    status: "evaluated",
    totalQuestions,
    answeredCount,
    unansweredCount,
    correctCount,
    incorrectCount,
    score,
    maxScore,
    percentage,
    durationSeconds,
    rejectedQuestionIds
  };
}

/**
 * Strips any answers, questionIds, or internal data before returning API responses.
 * Students and responses NEVER receive answer keys.
 */
export function buildSafeEvaluationResponse(attemptId, evaluation, { alreadyEvaluated = false } = {}) {
  return {
    ok: true,
    attemptId,
    alreadyEvaluated: Boolean(alreadyEvaluated),
    evaluation: {
      status: "evaluated",
      score: evaluation.score ?? 0,
      maxScore: evaluation.maxScore ?? 0,
      percentage: evaluation.percentage ?? 0,
      correctCount: evaluation.correctCount ?? 0,
      incorrectCount: evaluation.incorrectCount ?? 0,
      answeredCount: evaluation.answeredCount ?? 0,
      unansweredCount: evaluation.unansweredCount ?? 0,
      totalQuestions: evaluation.totalQuestions ?? 0,
      durationSeconds: evaluation.durationSeconds ?? 0
    }
  };
}
