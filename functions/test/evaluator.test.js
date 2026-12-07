const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isAlreadyEvaluated,
  resolveQuestionMarks,
  parseSubmittedOption,
  evaluateSubmittedAttempt
} = require("../evaluator");

test("isAlreadyEvaluated detects evaluated status, numeric score, or evaluatedAt timestamp", () => {
  assert.equal(isAlreadyEvaluated({ status: "submitted", score: null }), false);
  assert.equal(isAlreadyEvaluated({ status: "evaluated", score: null }), true);
  assert.equal(isAlreadyEvaluated({ status: "submitted", score: 0 }), true);
  assert.equal(isAlreadyEvaluated({ status: "submitted", score: null, evaluatedAt: { seconds: 100 } }), true);
});

test("evaluateSubmittedAttempt computes accurate score, marks, counts, and percentage", () => {
  const attempt = {
    studentUid: "stu-1",
    courseId: "java-full-stack-development",
    level: "basic",
    questionIds: ["q1", "q2", "q3", "q4"],
    answers: {
      q1: 1, // correct (2 marks)
      q2: 0, // incorrect (correct is 2, 1 mark)
      q3: 3  // correct (3 marks)
      // q4 unanswered (2 marks)
    },
    durationSeconds: 185,
    // Client-tampered fields that must NEVER be trusted
    score: 999,
    maxScore: 1,
    percentage: 100,
    correctCount: 99
  };

  const keyDocs = new Map([
    ["q1", { courseId: "java-full-stack-development", level: "basic", correctIndex: 1, marks: 2 }],
    ["q2", { courseId: "java-full-stack-development", level: "basic", correctIndex: 2, marks: 1 }],
    ["q3", { courseId: "java-full-stack-development", level: "basic", correctIndex: 3, marks: 3 }],
    ["q4", { courseId: "java-full-stack-development", level: "basic", correctIndex: 0, marks: 2 }]
  ]);

  const result = evaluateSubmittedAttempt(attempt, keyDocs);
  assert.equal(result.status, "evaluated");
  assert.equal(result.totalQuestions, 4);
  assert.equal(result.answeredCount, 3);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.correctCount, 2);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.score, 5);
  assert.equal(result.maxScore, 8);
  assert.equal(result.percentage, 62.5);
  assert.equal(result.durationSeconds, 185);
  assert.deepEqual(result.ignoredQuestionIds, []);
});

test("evaluateSubmittedAttempt ignores duplicate IDs, cross-course/level IDs, and invalid option indices", () => {
  const attempt = {
    courseId: "python-full-stack-development",
    level: "intermediate",
    questionIds: ["q1", "q1", "q-other-course", "q-wrong-level", "q2"],
    answers: {
      q1: 2, // correct (only counted once)
      "q-other-course": 0,
      "q-wrong-level": 0,
      q2: 9 // invalid index -> answered + incorrect
    },
    durationSeconds: 60
  };

  const keyDocs = new Map([
    ["q1", { courseId: "python-full-stack-development", level: "intermediate", correctIndex: 2, marks: 1 }],
    ["q-other-course", { courseId: "java-full-stack-development", level: "intermediate", correctIndex: 0, marks: 5 }],
    ["q-wrong-level", { courseId: "python-full-stack-development", level: "basic", correctIndex: 0, marks: 5 }],
    ["q2", { courseId: "python-full-stack-development", level: "intermediate", correctIndex: 1, marks: 1 }]
  ]);

  const result = evaluateSubmittedAttempt(attempt, keyDocs);
  assert.equal(result.totalQuestions, 2);
  assert.equal(result.answeredCount, 2);
  assert.equal(result.unansweredCount, 0);
  assert.equal(result.correctCount, 1);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.score, 1);
  assert.equal(result.maxScore, 2);
  assert.equal(result.percentage, 50);
  assert.deepEqual(result.ignoredQuestionIds, ["q-other-course", "q-wrong-level"]);
});

test("evaluateSubmittedAttempt handles zero maxScore safely without NaN or Infinity", () => {
  const result = evaluateSubmittedAttempt(
    {
      courseId: "data-science",
      level: "advanced",
      questionIds: ["missing-q"],
      answers: { "missing-q": 0 },
      durationSeconds: 10
    },
    new Map()
  );
  assert.equal(result.totalQuestions, 0);
  assert.equal(result.score, 0);
  assert.equal(result.maxScore, 0);
  assert.equal(result.percentage, 0);
  assert.deepEqual(result.ignoredQuestionIds, ["missing-q"]);
});

test("resolveQuestionMarks prefers positive numeric marks on question doc then key doc", () => {
  assert.equal(resolveQuestionMarks({ marks: 4 }, { marks: 2 }), 4);
  assert.equal(resolveQuestionMarks({}, { marks: 3 }), 3);
  assert.equal(resolveQuestionMarks({ marks: -1 }, { marks: 0 }), 1);
});

test("parseSubmittedOption validates integer bounds 0..3 cleanly", () => {
  assert.equal(parseSubmittedOption(undefined), null);
  assert.equal(parseSubmittedOption(null), null);
  assert.equal(parseSubmittedOption(""), null);
  assert.equal(parseSubmittedOption(0), 0);
  assert.equal(parseSubmittedOption("3"), 3);
  assert.equal(parseSubmittedOption(4), "invalid");
  assert.equal(parseSubmittedOption("A"), "invalid");
});
