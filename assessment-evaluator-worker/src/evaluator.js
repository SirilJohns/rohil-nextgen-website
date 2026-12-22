/**
 * Authoritative MCQ evaluation rules shared with unit tests.
 * Validates question IDs, courseId, level, option bounds (0..3), and server marks.
 */

const VALID_LEVELS = new Set(["basic", "intermediate", "advanced"]);
export const MCQ_ONLY_COURSE_IDS = Object.freeze(
  new Set(["ui-ux-design", "digital-marketing", "business-analytics", "game-development"])
);

/**
 * Returns true when a course ID runs strictly in MCQ-only assessment mode.
 * @param {string | null | undefined} courseId
 * @returns {boolean}
 */
export function isMcqOnlyCourse(courseId) {
  return MCQ_ONLY_COURSE_IDS.has(String(courseId || "").trim().toLowerCase());
}

/**
 * Checks whether an attempt document has already been evaluated.
 * @param {Record<string, any> | null | undefined} attempt
 * @returns {boolean}
 */
export function isAlreadyEvaluated(attempt) {
  if (!attempt || typeof attempt !== "object") return false;
  if (String(attempt.status || "").trim().toLowerCase() === "evaluated") return true;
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

function round2(n) {
  return Math.round(Number(n || 0) * 100) / 100;
}

/**
 * Combines MCQ evaluation metrics with server-graded coding submission totals.
 * Preserves pure MCQ compatibility when no codingQuestionIds are assigned.
 */
export function computeCombinedAttemptMetrics(mcqEval, codingQuestionIds = [], codingQuestionDocsById = new Map(), codingSubDocsById = new Map()) {
  const uniqueCodingIds = [...new Set((Array.isArray(codingQuestionIds) ? codingQuestionIds : []).map((id) => String(id || "").trim()).filter(Boolean))];
  const mcqScore = round2(mcqEval.score ?? 0);
  const mcqMaxScore = round2(mcqEval.maxScore ?? 0);

  if (!uniqueCodingIds.length) {
    const pct = mcqMaxScore > 0 ? round2((mcqScore / mcqMaxScore) * 100) : 0;
    return {
      ...mcqEval,
      assessmentFormat: "mcq",
      mcqScore,
      mcqMaxScore,
      score: mcqScore,
      maxScore: mcqMaxScore,
      percentage: pct
    };
  }

  let codingScore = 0;
  let codingMaxScore = 0;
  let codingPassedCases = 0;
  let codingTotalCases = 0;
  let codingSubmittedCount = 0;

  for (const cqId of uniqueCodingIds) {
    const qDoc = codingQuestionDocsById.get(cqId) || null;
    const subDoc = codingSubDocsById.get(cqId) || null;
    const qMax = typeof qDoc?.marks === "number" && qDoc.marks > 0 ? qDoc.marks : 10;
    codingMaxScore = round2(codingMaxScore + qMax);

    if (subDoc && subDoc.status && subDoc.status !== "evaluating") {
      codingSubmittedCount += 1;
      const earned = typeof subDoc.score === "number" && Number.isFinite(subDoc.score) ? Math.min(qMax, Math.max(0, subDoc.score)) : 0;
      codingScore = round2(codingScore + earned);
      codingPassedCases += Number(subDoc.passedCount) || 0;
      codingTotalCases += Number(subDoc.totalCases) || 0;
    }
  }

  const combinedScore = round2(mcqScore + codingScore);
  const combinedMax = round2(mcqMaxScore + codingMaxScore);
  const combinedPct = combinedMax > 0 ? round2((combinedScore / combinedMax) * 100) : 0;

  return {
    ...mcqEval,
    assessmentFormat: "combined",
    mcqScore,
    mcqMaxScore,
    codingScore,
    codingMaxScore,
    codingPassedCases,
    codingTotalCases,
    codingSubmittedCount,
    score: combinedScore,
    maxScore: combinedMax,
    percentage: combinedPct
  };
}

/**
 * Strips any answers, questionIds, or internal data before returning API responses.
 * Students and responses NEVER receive answer keys or hidden test cases.
 */
export function buildSafeEvaluationResponse(attemptId, evaluation, { alreadyEvaluated = false } = {}) {
  const safeEval = {
    status: "evaluated",
    assessmentFormat: evaluation.assessmentFormat || (Array.isArray(evaluation.codingQuestionIds) && evaluation.codingQuestionIds.length ? "combined" : "mcq"),
    score: evaluation.score ?? 0,
    maxScore: evaluation.maxScore ?? 0,
    percentage: evaluation.percentage ?? 0,
    correctCount: evaluation.correctCount ?? 0,
    incorrectCount: evaluation.incorrectCount ?? 0,
    answeredCount: evaluation.answeredCount ?? 0,
    unansweredCount: evaluation.unansweredCount ?? 0,
    totalQuestions: evaluation.totalQuestions ?? 0,
    durationSeconds: evaluation.durationSeconds ?? 0
  };

  if (safeEval.assessmentFormat === "combined" || typeof evaluation.codingMaxScore === "number") {
    safeEval.mcqScore = evaluation.mcqScore ?? 0;
    safeEval.mcqMaxScore = evaluation.mcqMaxScore ?? 0;
    safeEval.codingScore = evaluation.codingScore ?? 0;
    safeEval.codingMaxScore = evaluation.codingMaxScore ?? 0;
    safeEval.codingPassedCases = evaluation.codingPassedCases ?? 0;
    safeEval.codingTotalCases = evaluation.codingTotalCases ?? 0;
    safeEval.codingSubmittedCount = evaluation.codingSubmittedCount ?? 0;
  }

  return {
    ok: true,
    attemptId,
    alreadyEvaluated: Boolean(alreadyEvaluated),
    evaluation: safeEval
  };
}
