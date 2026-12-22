import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { db } from "./firebase-config.js";

/**
 * Approved 21 courses for Rohil NextGen Assessment Module.
 * Each course defines 3 difficulty levels:
 * - basic: 15 questions
 * - intermediate: 15 questions
 * - advanced: 20 questions
 */
export const ASSESSMENT_LEVELS = Object.freeze({
  basic: {
    id: "basic",
    label: "Basic",
    questionCount: 15,
    codingQuestionCount: 3,
    codingMarksPerQuestion: 10,
    timePerQuestionSec: 60,
    description: "Core syntax, concepts, and foundational knowledge (15 MCQ + 3 Coding)."
  },
  intermediate: {
    id: "intermediate",
    label: "Intermediate",
    questionCount: 15,
    codingQuestionCount: 3,
    codingMarksPerQuestion: 10,
    timePerQuestionSec: 60,
    description: "Applied problem solving, debugging, and practical patterns (15 MCQ + 3 Coding)."
  },
  advanced: {
    id: "advanced",
    label: "Advanced",
    questionCount: 20,
    codingQuestionCount: 3,
    codingMarksPerQuestion: 10,
    timePerQuestionSec: 60,
    description: "Architecture, optimization, edge cases, and production scenarios (20 MCQ + 3 Coding)."
  }
});

export const APPROVED_COURSES = Object.freeze([
  { courseId: "java-full-stack-development", title: "Java Full Stack Development", category: "Full Stack Development" },
  { courseId: "python-full-stack-development", title: "Python Full Stack Development", category: "Full Stack Development" },
  { courseId: "mern-stack-development", title: "MERN Stack Development", category: "Full Stack Development" },
  { courseId: "software-testing", title: "Software Testing", category: "Software Testing & QA" },
  { courseId: "automation-testing", title: "Automation Testing", category: "Software Testing & QA" },
  { courseId: "data-analytics", title: "Data Analytics", category: "Data & Analytics" },
  { courseId: "data-science", title: "Data Science", category: "Data & Analytics" },
  { courseId: "artificial-intelligence", title: "Artificial Intelligence", category: "AI & Machine Learning" },
  { courseId: "machine-learning", title: "Machine Learning", category: "AI & Machine Learning" },
  { courseId: "generative-ai", title: "Generative AI", category: "AI & Machine Learning" },
  { courseId: "cyber-security", title: "Cyber Security", category: "Cyber Security" },
  { courseId: "cloud-computing", title: "Cloud Computing", category: "Cloud & DevOps" },
  { courseId: "devops-engineering", title: "DevOps Engineering", category: "Cloud & DevOps" },
  { courseId: "ui-ux-design", title: "UI/UX Design", category: "UI/UX & Design" },
  { courseId: "digital-marketing", title: "Digital Marketing", category: "Digital Marketing" },
  { courseId: "business-analytics", title: "Business Analytics", category: "Data & Analytics" },
  { courseId: "mobile-app-development", title: "Mobile App Development", category: "Mobile App Development" },
  { courseId: "database-management", title: "Database Management", category: "Databases & Core IT" },
  { courseId: "salesforce-development", title: "Salesforce Development", category: "ERP & CRM Enterprise" },
  { courseId: "graphic-design", title: "Graphic Design", category: "UI/UX & Design" },
  { courseId: "video-editing", title: "Video Editing", category: "UI/UX & Design" },
  { courseId: "game-development", title: "Game Development", category: "Game Development" }
]).map((course, index) => ({
  ...course,
  order: index + 1,
  isActive: true,
  levels: {
    basic: { questionCount: 15, timePerQuestionSec: 60 },
    intermediate: { questionCount: 15, timePerQuestionSec: 60 },
    advanced: { questionCount: 20, timePerQuestionSec: 60 }
  },
  totalQuestions: 50
}));

export const MCQ_ONLY_COURSE_IDS = Object.freeze(
  new Set(["ui-ux-design", "digital-marketing", "business-analytics", "game-development"])
);

/**
 * Returns true when the given courseId runs strictly in MCQ-only mode (no coding section).
 * @param {string | null | undefined} courseId
 * @returns {boolean}
 */
export function isMcqOnlyCourse(courseId) {
  return MCQ_ONLY_COURSE_IDS.has(String(courseId || "").trim().toLowerCase());
}

export const COLLECTIONS = Object.freeze({
  students: "students",
  courses: "courses",
  questions: "questions",
  codingQuestions: "codingQuestions",
  codingSubmissions: "codingSubmissions",
  assessmentAttempts: "assessmentAttempts"
});

/**
 * Strips any answer-key fields so correct answers are never exposed to client state.
 */
function sanitizeQuestionForStudent(id, data) {
  const options = Array.isArray(data.options) ? data.options.slice(0, 4).map(String) : [];
  return {
    id,
    courseId: String(data.courseId || ""),
    level: String(data.level || "basic").toLowerCase(),
    questionNumber: Number(data.questionNumber) || 0,
    questionText: String(data.questionText || ""),
    options,
    marks: Number(data.marks) || 1
  };
}

/**
 * Creates or updates a student profile in Firestore keyed by Firebase Auth UID.
 * Passwords are NEVER stored in Firestore.
 */
export async function saveStudentProfile(uid, profile) {
  if (!uid) throw new Error("Missing Firebase Authentication UID.");

  const payload = {
    uid,
    fullName: String(profile.fullName || "").trim(),
    email: String(profile.email || "").trim().toLowerCase(),
    phone: String(profile.phone || "").trim(),
    alternatePhone: String(profile.alternatePhone || "").trim(),
    courseId: String(profile.courseId || "").trim(),
    courseTitle: String(profile.courseTitle || "").trim(),
    role: "student",
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await setDoc(doc(db, COLLECTIONS.students, uid), payload);
  return payload;
}

/**
 * Fetches the authenticated student's own profile document.
 */
export async function getStudentProfile(uid) {
  if (!uid) throw new Error("Missing Firebase Authentication UID.");
  const snap = await getDoc(doc(db, COLLECTIONS.students, uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

/**
 * Loads the 21 approved courses, merging metadata from Firestore `courses` if present.
 * Falls back cleanly to the canonical 21 approved course schemas when Firestore `courses` is empty.
 */
export async function getCoursesWithMetadata() {
  const baseMap = new Map(APPROVED_COURSES.map((c) => [c.courseId, { ...c }]));
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.courses));
    snap.forEach((docSnap) => {
      const data = docSnap.data() || {};
      const id = data.courseId || docSnap.id;
      if (baseMap.has(id)) {
        const existing = baseMap.get(id);
        baseMap.set(id, {
          ...existing,
          title: data.title || existing.title,
          category: data.category || existing.category,
          isActive: data.isActive !== false,
          levels: data.levels || existing.levels
        });
      }
    });
  } catch (err) {
    // Allow graceful rendering with static approved catalog metadata if rules/network block reads
    if (err?.code !== "permission-denied") {
      console.warn("Unable to load Firestore courses metadata:", err?.code || err?.message);
    }
  }
  return Array.from(baseMap.values()).sort((a, b) => a.order - b.order);
}

/**
 * Fetches active MCQ questions for a specific course and difficulty level.
 * Returns sanitized questions only (never exposes answer keys).
 */
export async function getAssessmentQuestions(courseId, level) {
  const levelConfig = ASSESSMENT_LEVELS[level];
  if (!levelConfig) {
    throw new Error("Invalid assessment difficulty level.");
  }

  const questionsRef = collection(db, COLLECTIONS.questions);
  const q = query(
    questionsRef,
    where("courseId", "==", courseId),
    where("level", "==", level),
    where("isActive", "==", true)
  );

  const snap = await getDocs(q);
  const items = [];
  snap.forEach((docSnap) => {
    const sanitized = sanitizeQuestionForStudent(docSnap.id, docSnap.data() || {});
    if (sanitized.questionText && sanitized.options.length === 4) {
      items.push(sanitized);
    }
  });

  items.sort((a, b) => a.questionNumber - b.questionNumber);
  return items.slice(0, levelConfig.questionCount);
}

/**
 * Saves a student's submitted assessment attempt in `assessmentAttempts`.
 * `score` is intentionally left `null` so official grading happens securely server-side or via admin evaluation.
 */
export async function submitAssessmentAttempt(attemptPayload) {
  const {
    studentUid,
    studentName,
    studentEmail,
    courseId,
    courseTitle,
    level,
    totalQuestions,
    answeredCount,
    answers,
    questionIds,
    codingQuestionIds,
    assessmentFormat,
    durationSeconds,
    startedAtIso
  } = attemptPayload;

  if (!studentUid) throw new Error("User must be signed in to submit an assessment.");

  const docData = {
    studentUid,
    studentName: String(studentName || "").trim(),
    studentEmail: String(studentEmail || "").trim().toLowerCase(),
    courseId,
    courseTitle,
    level,
    totalQuestions: Number(totalQuestions) || 0,
    answeredCount: Number(answeredCount) || 0,
    unansweredCount: Math.max(0, (Number(totalQuestions) || 0) - (Number(answeredCount) || 0)),
    answers: answers || {},
    questionIds: Array.isArray(questionIds) ? questionIds : [],
    durationSeconds: Number(durationSeconds) || 0,
    startedAtIso: startedAtIso || new Date().toISOString(),
    submittedAt: serverTimestamp(),
    score: null,
    maxScore: Number(totalQuestions) || 0,
    status: "submitted"
  };

  if (Array.isArray(codingQuestionIds) && codingQuestionIds.length > 0 && !isMcqOnlyCourse(courseId)) {
    docData.assessmentFormat = assessmentFormat === "combined" ? "combined" : "mcq";
    docData.codingQuestionIds = codingQuestionIds.map(String);
  } else if (assessmentFormat === "mcq" || isMcqOnlyCourse(courseId)) {
    docData.assessmentFormat = "mcq";
  }

  const ref = await addDoc(collection(db, COLLECTIONS.assessmentAttempts), docData);
  return { attemptId: ref.id, ...docData };
}

function normalizeAttemptRecord(docSnap) {
  const data = docSnap.data() || {};
  const docId = String(docSnap.id || "").trim();
  const rawAttemptId = typeof data.attemptId === "string" ? data.attemptId.trim() : "";
  return {
    ...data,
    id: docId,
    attemptId: rawAttemptId || docId
  };
}

/**
 * Fetches past assessment attempts belonging ONLY to the signed-in student (`studentUid == uid`).
 */
export async function getStudentAttempts(uid) {
  if (!uid) return [];
  const attemptsRef = collection(db, COLLECTIONS.assessmentAttempts);
  const q = query(
    attemptsRef,
    where("studentUid", "==", uid),
    orderBy("submittedAt", "desc")
  );

  try {
    const snap = await getDocs(q);
    return snap.docs.map(normalizeAttemptRecord);
  } catch (err) {
    // Fallback without composite index requirement if Firestore index is not created yet
    if (err?.code === "failed-precondition") {
      const fallbackQ = query(attemptsRef, where("studentUid", "==", uid));
      const snap = await getDocs(fallbackQ);
      const list = snap.docs.map(normalizeAttemptRecord);
      return list.sort((a, b) => {
        const aSec = a.submittedAt?.seconds || 0;
        const bSec = b.submittedAt?.seconds || 0;
        return bSec - aSec;
      });
    }
    throw err;
  }
}

/**
 * Subscribes in real time to a submitted assessment attempt owned by the signed-in student
 * so server-side evaluation results appear automatically without manual page refresh.
 */
export function subscribeToAttemptResult(attemptId, onUpdate, onError) {
  if (!attemptId) return () => {};
  const ref = doc(db, COLLECTIONS.assessmentAttempts, attemptId);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      onUpdate({ attemptId: snap.id, ...snap.data() });
    },
    (err) => {
      if (typeof onError === "function") onError(err);
    }
  );
}

/**
 * Strips any hidden test cases defensively so only public problem statement & sampleCases reach students.
 */
function sanitizeCodingQuestionForStudent(id, data) {
  const sampleCases = Array.isArray(data.sampleCases)
    ? data.sampleCases.map((tc) => ({
        input: String(tc?.input ?? ""),
        expectedOutput: String(tc?.expectedOutput ?? tc?.expected_output ?? "")
      }))
    : [];
  return {
    id,
    courseId: String(data.courseId || ""),
    level: String(data.level || "basic").toLowerCase(),
    questionNumber: Number(data.questionNumber) || 0,
    title: String(data.title || ""),
    description: String(data.description || ""),
    inputFormat: String(data.inputFormat || ""),
    outputFormat: String(data.outputFormat || ""),
    constraints: String(data.constraints || ""),
    sampleInput: String(data.sampleInput ?? sampleCases[0]?.input ?? ""),
    sampleOutput: String(data.sampleOutput ?? sampleCases[0]?.expectedOutput ?? ""),
    sampleCases,
    allowedCompilers: Array.isArray(data.allowedCompilers) ? data.allowedCompilers.map(String) : [],
    starterCodeByLanguage:
      data.starterCodeByLanguage && typeof data.starterCodeByLanguage === "object"
        ? { ...data.starterCodeByLanguage }
        : {},
    marks: typeof data.marks === "number" && data.marks > 0 ? data.marks : 10,
    cpuTimeLimitSec: typeof data.cpuTimeLimitSec === "number" && data.cpuTimeLimitSec > 0 ? data.cpuTimeLimitSec : 2,
    memoryLimitKb: typeof data.memoryLimitKb === "number" && data.memoryLimitKb > 0 ? data.memoryLimitKb : 128000
  };
}

/**
 * Fetches active coding questions for a specific course and level (up to 3 questions).
 */
export async function getCodingQuestions(courseId, level) {
  const levelConfig = ASSESSMENT_LEVELS[level];
  if (!levelConfig) {
    throw new Error("Invalid assessment difficulty level.");
  }

  const ref = collection(db, COLLECTIONS.codingQuestions);
  const q = query(
    ref,
    where("courseId", "==", courseId),
    where("level", "==", level),
    where("isActive", "==", true)
  );

  const snap = await getDocs(q);
  const items = [];
  snap.forEach((docSnap) => {
    const sanitized = sanitizeCodingQuestionForStudent(docSnap.id, docSnap.data() || {});
    if (sanitized.title && sanitized.description) {
      items.push(sanitized);
    }
  });

  items.sort((a, b) => a.questionNumber - b.questionNumber);
  return items.slice(0, levelConfig.codingQuestionCount || 3);
}

/**
 * Fetches coding submissions belonging ONLY to the signed-in student for an attempt.
 */
export async function getStudentCodingSubmissions(attemptId, uid) {
  if (!attemptId || !uid) return [];
  const ref = collection(db, COLLECTIONS.codingSubmissions);
  const q = query(ref, where("attemptId", "==", attemptId), where("studentUid", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
