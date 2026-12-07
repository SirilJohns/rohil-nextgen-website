/**
 * Pure server-side MCQ assessment evaluator.
 * Kept framework-agnostic so evaluation rules and idempotency can be unit-tested cleanly.
 */

const VALID_LEVELS = new Set(["basic", "intermediate", "advanced"]);

/**
 * Checks whether an assessment attempt has already been evaluated (idempotency guard).
 * @param {Record<string, any> | null | undefined} attempt
 * @returns {boolean}
 */
function isAlreadyEvaluated(attempt) {
  if (!attempt || typeof attempt !== "object") return false;
  if (attempt.status === "evaluated") return true;
  if (typeof attempt.score === "number") return true;
  if (attempt.evaluatedAt !== undefined && attempt.evaluatedAt !== null) return true;
  return false;
}

/**
 * Resolves authoritative positive marks for a question from `questions` / `questionKeys`.
 * Never trusts client-submitted maxScore or marks.
 */
function resolveQuestionMarks(questionDoc, keyDoc) {
  const candidates = [questionDoc?.marks, keyDoc?.marks];
  for (const val of candidates) {
    if (typeof val === "number" && Number.isFinite(val) && val > 0) {
      return val;
    }
  }
  return 1;
}

/**
 * Normalizes a student's submitted answer index (`0..3`) or returns `null` if unanswered.
 * Invalid non-empty values return `"invalid"` so they count as answered + incorrect.
 */
function parseSubmittedOption(rawVal) {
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
 * Evaluates a submitted assessment attempt strictly against server-side questionKeys
 * and optional question metadata documents.
 *
 * @param {Record<string, any>} attempt - Raw Firestore document from `assessmentAttempts`
 * @param {Map<string, Record<string, any>>} keyDocsById - Authoritative docs from `questionKeys`
 * @param {Map<string, Record<string, any>>} [questionDocsById] - Optional docs from `questions`
 * @returns {{
 *   status: "evaluated",
 *   totalQuestions: number,
 *   answeredCount: number,
 *   unansweredCount: number,
 *   correctCount: number,
 *   incorrectCount: number,
 *   score: number,
 *   maxScore: number,
 *   percentage: number,
 *   durationSeconds: number,
 *   ignoredQuestionIds: string[]
 * }}
 */
function evaluateSubmittedAttempt(attempt, keyDocsById, questionDocsById = new Map()) {
  if (!attempt || typeof attempt !== "object") {
    throw new Error("Missing assessment attempt payload.");
  }

  const courseId = String(attempt.courseId || "").trim();
  const level = String(attempt.level || "").trim().toLowerCase();
  if (!courseId || !VALID_LEVELS.has(level)) {
    throw new Error(`Invalid courseId ("${courseId}") or level ("${level}") on attempt.`);
  }

  const rawQuestionIds = Array.isArray(attempt.questionIds) ? attempt.questionIds : [];
  // Deduplicate question IDs while preserving submission order to prevent duplicate scoring
  const seenIds = new Set();
  const uniqueQuestionIds = [];
  for (const rawId of rawQuestionIds) {
    const id = String(rawId || "").trim();
    if (id && !seenIds.has(id)) {
      seenIds.add(id);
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
  const ignoredQuestionIds = [];

  for (const qId of uniqueQuestionIds) {
    const keyDoc = keyDocsById.get(qId) || null;
    const questionDoc = questionDocsById.get(qId) || null;

    if (!keyDoc) {
      ignoredQuestionIds.push(qId);
      continue;
    }

    // Validate that the question and answer key belong strictly to the submitted course & level
    const keyCourseId = String(keyDoc.courseId || "").trim();
    const keyLevel = String(keyDoc.level || "").trim().toLowerCase();
    if (keyCourseId !== courseId || keyLevel !== level) {
      ignoredQuestionIds.push(qId);
      continue;
    }

    if (questionDoc) {
      const qCourseId = String(questionDoc.courseId || "").trim();
      const qLevel = String(questionDoc.level || "").trim().toLowerCase();
      if (qCourseId !== courseId || qLevel !== level) {
        ignoredQuestionIds.push(qId);
        continue;
      }
    }

    const correctIndex = Number(keyDoc.correctIndex);
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
      ignoredQuestionIds.push(qId);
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
    ignoredQuestionIds
  };
}

module.exports = {
  isAlreadyEvaluated,
  resolveQuestionMarks,
  parseSubmittedOption,
  evaluateSubmittedAttempt
};
