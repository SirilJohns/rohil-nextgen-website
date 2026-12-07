const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { logger } = require("firebase-functions");
const { isAlreadyEvaluated, evaluateSubmittedAttempt } = require("./evaluator");

initializeApp();
const db = getFirestore();

/**
 * Automatically grades newly created student assessment attempts in `asia-south1`.
 * Runs inside a Firestore transaction for strict idempotency so no attempt is scored twice.
 */
exports.evaluateAssessmentAttempt = onDocumentCreated(
  {
    document: "assessmentAttempts/{attemptId}",
    region: "asia-south1"
  },
  async (event) => {
    const attemptId = event.params.attemptId;
    const snap = event.data;
    if (!snap || !snap.exists) {
      logger.warn("evaluateAssessmentAttempt triggered with empty snapshot", { attemptId });
      return;
    }

    const initialData = snap.data() || {};
    if (isAlreadyEvaluated(initialData) || initialData.status !== "submitted") {
      logger.info("Skipping evaluation: attempt already evaluated or not in submitted state", {
        attemptId,
        status: initialData.status
      });
      return;
    }

    const attemptRef = db.collection("assessmentAttempts").doc(attemptId);

    await db.runTransaction(async (tx) => {
      const freshSnap = await tx.get(attemptRef);
      if (!freshSnap.exists) return;

      const attempt = freshSnap.data() || {};
      if (isAlreadyEvaluated(attempt) || attempt.status !== "submitted") {
        logger.info("Idempotency guard skipped duplicate evaluation inside transaction", {
          attemptId,
          status: attempt.status
        });
        return;
      }

      const rawIds = Array.isArray(attempt.questionIds) ? attempt.questionIds : [];
      const uniqueIds = [...new Set(rawIds.map((id) => String(id || "").trim()).filter(Boolean))];

      const keyDocsById = new Map();
      const questionDocsById = new Map();

      if (uniqueIds.length > 0) {
        const keyRefs = uniqueIds.map((qId) => db.collection("questionKeys").doc(qId));
        const questionRefs = uniqueIds.map((qId) => db.collection("questions").doc(qId));
        const allSnaps = await tx.getAll(...keyRefs, ...questionRefs);

        const half = uniqueIds.length;
        for (let i = 0; i < half; i++) {
          const qId = uniqueIds[i];
          const keySnap = allSnaps[i];
          const questionSnap = allSnaps[half + i];
          if (keySnap.exists) keyDocsById.set(qId, keySnap.data() || {});
          if (questionSnap.exists) questionDocsById.set(qId, questionSnap.data() || {});
        }
      }

      const evaluated = evaluateSubmittedAttempt(attempt, keyDocsById, questionDocsById);
      if (evaluated.ignoredQuestionIds.length > 0) {
        logger.warn("Ignored missing or mismatched question IDs during attempt evaluation", {
          attemptId,
          ignoredQuestionIds: evaluated.ignoredQuestionIds
        });
      }

      // Preserve existing student metadata, course, level, answers, questionIds, and submittedAt
      tx.update(attemptRef, {
        status: evaluated.status,
        score: evaluated.score,
        maxScore: evaluated.maxScore,
        percentage: evaluated.percentage,
        correctCount: evaluated.correctCount,
        incorrectCount: evaluated.incorrectCount,
        answeredCount: evaluated.answeredCount,
        unansweredCount: evaluated.unansweredCount,
        totalQuestions: evaluated.totalQuestions,
        durationSeconds: evaluated.durationSeconds,
        evaluatedAt: FieldValue.serverTimestamp()
      });

      logger.info("Successfully evaluated assessment attempt", {
        attemptId,
        studentUid: attempt.studentUid,
        courseId: attempt.courseId,
        level: attempt.level,
        score: evaluated.score,
        maxScore: evaluated.maxScore,
        percentage: evaluated.percentage
      });
    });
  }
);
