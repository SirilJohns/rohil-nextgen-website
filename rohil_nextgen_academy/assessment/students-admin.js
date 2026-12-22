import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  updateDoc,
  writeBatch,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import * as firebaseConfigMod from "./firebase-config.js";
const auth = firebaseConfigMod.adminAuth || firebaseConfigMod.auth;
const db = firebaseConfigMod.adminDb || firebaseConfigMod.db;
import { APPROVED_COURSES, ASSESSMENT_LEVELS, COLLECTIONS } from "./firestore-service.js";
import { requestAttemptEvaluation, fetchSupportedCompilers } from "./evaluator-client.js";
import { initEnquiriesAdmin, loadEnquiriesData, resetEnquiriesState } from "./chatbot-enquiries-admin.js";

const QUESTION_KEYS_COLLECTION = "questionKeys";
const CODING_KEYS_COLLECTION = "codingQuestionKeys";
const MAX_ONLINE_COMPILER_TESTS = 32;
const OPTION_LETTERS = ["A", "B", "C", "D"];
const MAX_QUESTIONS_PER_BATCH = 200;
const COURSE_BY_ID = new Map(APPROVED_COURSES.map((c) => [c.courseId, c]));
const COURSE_BY_TITLE_LOWER = new Map(APPROVED_COURSES.map((c) => [c.title.trim().toLowerCase(), c]));

const state = {
  adminUser: null,
  students: [],
  attempts: [],
  attemptsByUid: new Map(),
  questionMode: "mcq",
  questions: [],
  questionKeysById: new Map(),
  codingQuestions: [],
  codingQuestionKeysById: new Map(),
  availableCompilers: [],
  questionsActiveOnlyFallback: false,
  selectedQuestionCourseId: null,
  attemptEvalStateById: new Map(),
  bulkPreview: null,
  codingImportPreview: null,
  pendingDeleteQuestionId: null,
  pendingDeleteType: "mcq",
  isSavingQuestion: false,
  isSavingCodingQuestion: false,
  isBulkUploading: false,
  isCodingImporting: false,
  isAdminSigningIn: false,
  authEventSeq: 0,
  activeTab: "overviewTab",
  selectedStudentUid: null
};

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showError(el, message) {
  if (!el) return;
  if (!message) {
    el.classList.add("rn-hidden");
    el.innerHTML = "";
    return;
  }
  el.classList.remove("rn-hidden");
  el.innerHTML = `<i class="fas fa-circle-exclamation" aria-hidden="true"></i><div>${escapeHtml(message)}</div>`;
}

function showInfo(el, message) {
  if (!el) return;
  if (!message) {
    el.classList.add("rn-hidden");
    el.innerHTML = "";
    return;
  }
  el.classList.remove("rn-hidden");
  el.innerHTML = `<i class="fas fa-circle-info" aria-hidden="true"></i><div>${escapeHtml(message)}</div>`;
}

function toJsDate(tsOrIso) {
  if (!tsOrIso) return null;
  if (typeof tsOrIso?.toDate === "function") return tsOrIso.toDate();
  if (typeof tsOrIso?.seconds === "number") return new Date(tsOrIso.seconds * 1000);
  const parsed = new Date(tsOrIso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateTime(tsOrIso) {
  const d = toJsDate(tsOrIso);
  return d ? d.toLocaleString() : "—";
}

function formatDateOnly(tsOrIso) {
  const d = toJsDate(tsOrIso);
  if (!d) return "—";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDuration(seconds) {
  if (typeof seconds !== "number" || Number.isNaN(seconds) || seconds < 0) return "—";
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function isAttemptEvaluated(attempt) {
  return attempt?.status === "evaluated" || typeof attempt?.score === "number";
}

function getAttemptStatusLabel(attempt) {
  return isAttemptEvaluated(attempt) ? "Evaluated" : "Pending Evaluation";
}

function formatAttemptMetrics(attempt) {
  const evaluated = isAttemptEvaluated(attempt);
  const evalState = attempt?.attemptId ? state.attemptEvalStateById.get(attempt.attemptId) : null;
  const totalQ = Number(attempt?.totalQuestions) || ASSESSMENT_LEVELS[attempt?.level]?.questionCount || 0;
  const isCombined =
    attempt?.assessmentFormat === "combined" ||
    (Array.isArray(attempt?.codingQuestionIds) && attempt.codingQuestionIds.length > 0) ||
    typeof attempt?.codingMaxScore === "number";
  const codingCount = Array.isArray(attempt?.codingQuestionIds) ? attempt.codingQuestionIds.length : 0;
  const maxScore = typeof attempt?.maxScore === "number" ? attempt.maxScore : totalQ;
  const answered = typeof attempt?.answeredCount === "number" ? attempt.answeredCount : "—";
  const unanswered = typeof attempt?.unansweredCount === "number" ? attempt.unansweredCount : "—";

  const codingSubStatusText = isCombined
    ? evaluated
      ? `${attempt?.codingSubmittedCount ?? codingCount}/${codingCount || 3} Evaluated`
      : typeof attempt?.codingSubmittedCount === "number" && attempt.codingSubmittedCount > 0
        ? `${attempt.codingSubmittedCount}/${codingCount || 3} Submitted`
        : "Pending Coding"
    : "MCQ Only";

  if (!evaluated) {
    let statusLabel = "Pending Evaluation";
    let badgeCls = "rn-badge-pending";
    if (evalState?.status === "evaluating") {
      statusLabel = "Evaluating";
      badgeCls = "rn-badge-evaluating";
    } else if (evalState?.status === "failed") {
      statusLabel = "Evaluation Failed";
      badgeCls = "rn-badge-inactive";
    }
    return {
      evaluated: false,
      isEvaluating: evalState?.status === "evaluating",
      statusLabel,
      badgeCls,
      errorMessage: evalState?.message || "",
      scoreText: "Pending",
      mcqScoreText: "Pending",
      codingScoreText: isCombined
        ? typeof attempt?.codingScore === "number"
          ? `${attempt.codingScore} / ${attempt.codingMaxScore ?? codingCount * 10}`
          : "Pending"
        : "—",
      codingSubStatusText,
      maxScoreText: maxScore > 0 ? String(maxScore) : "—",
      correctText: "Pending",
      incorrectText: "Pending",
      percentageText: "Pending",
      answeredText: String(answered),
      unansweredText: String(unanswered)
    };
  }

  const scoreVal = typeof attempt.score === "number" ? attempt.score : null;
  const scoreText = scoreVal !== null ? `${scoreVal} / ${maxScore}` : "Evaluated";
  const mcqScoreText =
    isCombined && typeof attempt.mcqScore === "number"
      ? `${attempt.mcqScore} / ${attempt.mcqMaxScore ?? totalQ}`
      : scoreText;
  const codingScoreText = isCombined
    ? `${attempt.codingScore ?? 0} / ${attempt.codingMaxScore ?? (codingCount * 10 || 30)}`
    : "—";
  const maxScoreText = maxScore > 0 ? String(maxScore) : "—";
  const correctText = typeof attempt.correctCount === "number" ? String(attempt.correctCount) : "—";
  const incorrectText = typeof attempt.incorrectCount === "number" ? String(attempt.incorrectCount) : "—";

  let percentageText = "—";
  if (typeof attempt.percentage === "number") {
    percentageText = `${Math.round(attempt.percentage * 100) / 100}%`;
  } else if (scoreVal !== null && maxScore > 0) {
    percentageText = `${Math.round((scoreVal / maxScore) * 10000) / 100}%`;
  }

  return {
    evaluated: true,
    isEvaluating: false,
    statusLabel: "Evaluated",
    badgeCls: "rn-badge-evaluated",
    errorMessage: "",
    scoreText,
    mcqScoreText,
    codingScoreText,
    codingSubStatusText,
    maxScoreText,
    correctText,
    incorrectText,
    percentageText,
    answeredText: String(answered),
    unansweredText: String(unanswered)
  };
}

/**
 * Strips any unexpected sensitive credential keys defensively before holding records in state.
 */
function sanitizeStudentDoc(docSnap) {
  const d = docSnap.data() || {};
  return {
    uid: String(d.uid || docSnap.id),
    fullName: String(d.fullName || "Unnamed Student"),
    email: String(d.email || ""),
    phone: String(d.phone || ""),
    alternatePhone: String(d.alternatePhone || ""),
    courseId: String(d.courseId || ""),
    courseTitle: String(d.courseTitle || d.courseId || "Unassigned"),
    role: String(d.role || "student"),
    isActive: d.isActive !== false,
    createdAt: d.createdAt || null,
    updatedAt: d.updatedAt || null
  };
}

function sanitizeAttemptDoc(docSnap) {
  const d = docSnap.data() || {};
  return {
    attemptId: docSnap.id,
    studentUid: String(d.studentUid || ""),
    studentName: String(d.studentName || ""),
    studentEmail: String(d.studentEmail || ""),
    courseId: String(d.courseId || ""),
    courseTitle: String(d.courseTitle || d.courseId || ""),
    level: String(d.level || "basic").toLowerCase(),
    questionIds: Array.isArray(d.questionIds) ? d.questionIds.map(String) : [],
    codingQuestionIds: Array.isArray(d.codingQuestionIds) ? d.codingQuestionIds.map(String) : [],
    assessmentFormat: String(d.assessmentFormat || "mcq").toLowerCase(),
    totalQuestions: typeof d.totalQuestions === "number" ? d.totalQuestions : 0,
    answeredCount: typeof d.answeredCount === "number" ? d.answeredCount : 0,
    unansweredCount: typeof d.unansweredCount === "number" ? d.unansweredCount : 0,
    durationSeconds: typeof d.durationSeconds === "number" ? d.durationSeconds : null,
    startedAtIso: d.startedAtIso || null,
    submittedAt: d.submittedAt || null,
    score: typeof d.score === "number" ? d.score : null,
    maxScore: typeof d.maxScore === "number" ? d.maxScore : (typeof d.totalQuestions === "number" ? d.totalQuestions : 0),
    mcqScore: typeof d.mcqScore === "number" ? d.mcqScore : null,
    mcqMaxScore: typeof d.mcqMaxScore === "number" ? d.mcqMaxScore : null,
    codingScore: typeof d.codingScore === "number" ? d.codingScore : null,
    codingMaxScore: typeof d.codingMaxScore === "number" ? d.codingMaxScore : null,
    codingPassedCases: typeof d.codingPassedCases === "number" ? d.codingPassedCases : null,
    codingTotalCases: typeof d.codingTotalCases === "number" ? d.codingTotalCases : null,
    codingSubmittedCount: typeof d.codingSubmittedCount === "number" ? d.codingSubmittedCount : null,
    correctCount: typeof d.correctCount === "number" ? d.correctCount : null,
    incorrectCount: typeof d.incorrectCount === "number" ? d.incorrectCount : null,
    percentage: typeof d.percentage === "number" ? d.percentage : null,
    status: String(d.status || "submitted").toLowerCase()
  };
}

function summarizeLevelForStudent(studentAttempts, levelId) {
  const matching = studentAttempts.filter((a) => a.level === levelId);
  const expectedQ = ASSESSMENT_LEVELS[levelId]?.questionCount || 0;
  if (!matching.length) {
    return { count: 0, latestScoreText: `0 attempts (/${expectedQ})` };
  }
  const latest = matching[0];
  const m = formatAttemptMetrics(latest);
  return {
    count: matching.length,
    latestScoreText: `${matching.length} attempt${matching.length > 1 ? "s" : ""} · ${m.scoreText}`
  };
}

function getFilteredStudents() {
  const search = ($("searchInput")?.value || "").trim().toLowerCase();
  const courseFilter = $("courseFilter")?.value || "";
  const dateFrom = $("dateFromFilter")?.value || "";
  const dateTo = $("dateToFilter")?.value || "";

  const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
  const toMs = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

  return state.students.filter((s) => {
    if (search) {
      const matchName = s.fullName.toLowerCase().includes(search);
      const matchEmail = s.email.toLowerCase().includes(search);
      if (!matchName && !matchEmail) return false;
    }
    if (courseFilter && s.courseId !== courseFilter) return false;
    if (fromMs !== null || toMs !== null) {
      const regDate = toJsDate(s.createdAt);
      if (!regDate) return false;
      const t = regDate.getTime();
      if (fromMs !== null && t < fromMs) return false;
      if (toMs !== null && t > toMs) return false;
    }
    return true;
  });
}

function getFilteredAttempts(filteredStudents) {
  const allowedUids = new Set(filteredStudents.map((s) => s.uid));
  const courseFilter = $("courseFilter")?.value || "";
  const search = ($("searchInput")?.value || "").trim().toLowerCase();

  return state.attempts.filter((a) => {
    if (allowedUids.has(a.studentUid)) return true;
    // Also surface attempts whose student profile wasn't found unless search/date excludes
    if (!state.students.some((s) => s.uid === a.studentUid)) {
      if (courseFilter && a.courseId !== courseFilter) return false;
      if (search && !a.studentName.toLowerCase().includes(search) && !a.studentEmail.toLowerCase().includes(search)) {
        return false;
      }
      if ($("dateFromFilter")?.value || $("dateToFilter")?.value) return false;
      return true;
    }
    return false;
  });
}

function populateCourseFilter() {
  const select = $("courseFilter");
  if (!select) return;
  const current = select.value;
  const map = new Map(APPROVED_COURSES.map((c) => [c.courseId, c.title]));
  state.students.forEach((s) => {
    if (s.courseId && !map.has(s.courseId)) {
      map.set(s.courseId, s.courseTitle || s.courseId);
    }
  });

  const opts = ['<option value="">All Courses</option>'];
  for (const [id, title] of map.entries()) {
    opts.push(`<option value="${escapeHtml(id)}">${escapeHtml(title)}</option>`);
  }
  select.innerHTML = opts.join("");
  if (current && map.has(current)) select.value = current;
}

function renderKpiSummary() {
  const totalStudents = state.students.length;
  const activeStudents = state.students.filter((s) => s.isActive).length;
  const inactiveStudents = state.students.filter((s) => !s.isActive).length;
  const totalAttempts = state.attempts.length;
  const completedAssessments = state.attempts.filter(isAttemptEvaluated).length;
  const pendingAssessments = totalAttempts - completedAssessments;

  if ($("kpiTotalStudents")) $("kpiTotalStudents").textContent = String(totalStudents);
  if ($("kpiActiveStudents")) $("kpiActiveStudents").textContent = String(activeStudents);
  if ($("kpiInactiveStudents")) $("kpiInactiveStudents").textContent = String(inactiveStudents);
  if ($("kpiTotalAttempts")) $("kpiTotalAttempts").textContent = String(totalAttempts);
  if ($("kpiCompletedAssessments")) $("kpiCompletedAssessments").textContent = String(completedAssessments);
  if ($("kpiPendingAssessments")) $("kpiPendingAssessments").textContent = String(pendingAssessments);
}

function renderCourseCounts(filteredStudents) {
  const countsEl = $("overviewCourseCounts");
  const breakdownWrap = $("courseBreakdownWrap");
  const courseList = new Map(APPROVED_COURSES.map((c) => [c.courseId, { courseId: c.courseId, title: c.title, students: 0, attempts: 0, evaluated: 0 }]));

  filteredStudents.forEach((s) => {
    if (!courseList.has(s.courseId)) {
      courseList.set(s.courseId || "unassigned", {
        courseId: s.courseId || "unassigned",
        title: s.courseTitle || s.courseId || "Unassigned",
        students: 0,
        attempts: 0,
        evaluated: 0
      });
    }
    courseList.get(s.courseId || "unassigned").students += 1;
  });

  state.attempts.forEach((a) => {
    const key = a.courseId || "unassigned";
    if (!courseList.has(key)) {
      courseList.set(key, { courseId: key, title: a.courseTitle || key, students: 0, attempts: 0, evaluated: 0 });
    }
    const entry = courseList.get(key);
    entry.attempts += 1;
    if (isAttemptEvaluated(a)) entry.evaluated += 1;
  });

  const rows = Array.from(courseList.values());

  if (countsEl) {
    countsEl.innerHTML = rows
      .map(
        (r) => `
          <div class="rn-course-count-item">
            <span>${escapeHtml(r.title)}</span>
            <span class="rn-course-count-badge">${r.students}</span>
          </div>
        `
      )
      .join("");
  }

  if (breakdownWrap) {
    breakdownWrap.innerHTML = `
      <table class="rn-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Course ID</th>
            <th>Registered Students</th>
            <th>Total Attempts</th>
            <th>Evaluated</th>
            <th>Pending</th>
          </tr>
        </thead>
        <tbody>
          ${rows
        .map(
          (r) => `
                <tr>
                  <td><strong>${escapeHtml(r.title)}</strong></td>
                  <td><code>${escapeHtml(r.courseId)}</code></td>
                  <td>${r.students}</td>
                  <td>${r.attempts}</td>
                  <td>${r.evaluated}</td>
                  <td>${r.attempts - r.evaluated}</td>
                </tr>
              `
        )
        .join("")}
        </tbody>
      </table>
    `;
  }
}

function buildStudentsTableHtml(students) {
  if (!students.length) {
    return '<div class="rn-empty-state">No registered students match the current search or filters.</div>';
  }

  const rowsHtml = students
    .map((s) => {
      const stuAttempts = state.attemptsByUid.get(s.uid) || [];
      const basicSum = summarizeLevelForStudent(stuAttempts, "basic");
      const intSum = summarizeLevelForStudent(stuAttempts, "intermediate");
      const advSum = summarizeLevelForStudent(stuAttempts, "advanced");
      const statusBadge = s.isActive
        ? '<span class="rn-badge rn-badge-active">Active</span>'
        : '<span class="rn-badge rn-badge-inactive">Inactive</span>';

      return `
        <tr>
          <td><strong>${escapeHtml(s.fullName)}</strong></td>
          <td>${escapeHtml(s.email)}</td>
          <td>${escapeHtml(s.phone || "—")}</td>
          <td>${escapeHtml(s.alternatePhone || "—")}</td>
          <td>${escapeHtml(s.courseTitle)}</td>
          <td>${escapeHtml(formatDateOnly(s.createdAt))}</td>
          <td>${statusBadge}</td>
          <td><span class="rn-badge rn-badge-neutral">${escapeHtml(basicSum.latestScoreText)}</span></td>
          <td><span class="rn-badge rn-badge-neutral">${escapeHtml(intSum.latestScoreText)}</span></td>
          <td><span class="rn-badge rn-badge-neutral">${escapeHtml(advSum.latestScoreText)}</span></td>
          <td>
            <button type="button" class="rn-btn rn-btn-secondary rn-btn-sm rn-view-student-btn" data-uid="${escapeHtml(s.uid)}">
              <i class="fas fa-eye" aria-hidden="true"></i> Profile &amp; History
            </button>
          </td>
        </tr>
      `;
    })
    .join("");

  return `
    <table class="rn-table">
      <thead>
        <tr>
          <th>Full Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Alternate Phone</th>
          <th>Registered Course</th>
          <th>Reg. Date</th>
          <th>Status</th>
          <th>Basic (15)</th>
          <th>Intermediate (15)</th>
          <th>Advanced (20)</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

function buildAttemptsTableHtml(attempts, includeStudentCols = true) {
  if (!attempts.length) {
    return '<div class="rn-empty-state">No assessment attempts recorded yet.</div>';
  }

  const rowsHtml = attempts
    .map((a) => {
      const m = formatAttemptMetrics(a);
      const levelLabel = ASSESSMENT_LEVELS[a.level]?.label || a.level;
      const levelMax = ASSESSMENT_LEVELS[a.level]?.questionCount || a.totalQuestions;
      const actionHtml = !m.evaluated
        ? `<button type="button" class="rn-btn rn-btn-primary rn-btn-sm" data-attempt-action="retry-eval" data-attempt-id="${escapeHtml(a.attemptId)}"${m.isEvaluating ? " disabled" : ""}>${m.isEvaluating ? "Evaluating..." : "Retry Evaluation"}</button>`
        : '<span style="color: var(--rn-muted); font-size: 0.8rem;">Completed</span>';

      return `
        <tr>
          ${includeStudentCols ? `<td><strong>${escapeHtml(a.studentName || "—")}</strong><br><small style="color: var(--rn-muted);">${escapeHtml(a.studentEmail)}</small></td>` : ""}
          <td>${escapeHtml(a.courseTitle || a.courseId)}</td>
          <td>${escapeHtml(levelLabel)} (${levelMax}q)</td>
          <td>${escapeHtml(m.mcqScoreText)}</td>
          <td>${escapeHtml(m.codingScoreText)}</td>
          <td><strong>${escapeHtml(m.scoreText)}</strong></td>
          <td>${escapeHtml(m.percentageText)}</td>
          <td><span class="rn-badge rn-badge-neutral">${escapeHtml(m.codingSubStatusText)}</span></td>
          <td>${escapeHtml(formatDuration(a.durationSeconds))}</td>
          <td>${escapeHtml(formatDateTime(a.submittedAt || a.startedAtIso))}</td>
          <td><span class="rn-badge ${m.badgeCls}"${m.errorMessage ? ` title="${escapeHtml(m.errorMessage)}"` : ""}>${escapeHtml(m.statusLabel)}</span></td>
          <td>${actionHtml}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <table class="rn-table">
      <thead>
        <tr>
          ${includeStudentCols ? "<th>Student</th>" : ""}
          <th>Course</th>
          <th>Level</th>
          <th>MCQ Score</th>
          <th>Coding Score</th>
          <th>Combined Score</th>
          <th>Percentage</th>
          <th>Coding Status</th>
          <th>Time Taken</th>
          <th>Assessment Date</th>
          <th>Evaluation Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

function renderFilteredViews() {
  const filteredStudents = getFilteredStudents();
  const filteredAttempts = getFilteredAttempts(filteredStudents);

  if ($("filterSummaryText")) {
    $("filterSummaryText").textContent =
      `Showing ${filteredStudents.length} of ${state.students.length} students and ${filteredAttempts.length} of ${state.attempts.length} assessment attempts.`;
  }

  const tableHtml = buildStudentsTableHtml(filteredStudents);
  if ($("overviewStudentsWrap")) $("overviewStudentsWrap").innerHTML = tableHtml;
  if ($("fullStudentsWrap")) $("fullStudentsWrap").innerHTML = tableHtml;
  if ($("allAttemptsWrap")) $("allAttemptsWrap").innerHTML = buildAttemptsTableHtml(filteredAttempts, true);

  renderCourseCounts(filteredStudents);

  document.querySelectorAll(".rn-view-student-btn").forEach((btn) => {
    btn.addEventListener("click", () => openStudentDetailModal(btn.getAttribute("data-uid")));
  });
}

function openStudentDetailModal(uid) {
  const student = state.students.find((s) => s.uid === uid);
  if (!student) return;
  state.selectedStudentUid = uid;

  const stuAttempts = state.attemptsByUid.get(uid) || [];
  if ($("studentModalTitle")) $("studentModalTitle").textContent = student.fullName;
  if ($("studentModalSubtitle")) $("studentModalSubtitle").textContent = `${student.email} · UID: ${student.uid}`;

  if ($("studentModalDetailsGrid")) {
    $("studentModalDetailsGrid").innerHTML = `
      <div class="rn-detail-box"><span>Full Name</span><strong>${escapeHtml(student.fullName)}</strong></div>
      <div class="rn-detail-box"><span>Email</span><strong>${escapeHtml(student.email)}</strong></div>
      <div class="rn-detail-box"><span>Phone</span><strong>${escapeHtml(student.phone || "—")}</strong></div>
      <div class="rn-detail-box"><span>Alternate Phone</span><strong>${escapeHtml(student.alternatePhone || "—")}</strong></div>
      <div class="rn-detail-box"><span>Registered Course</span><strong>${escapeHtml(student.courseTitle)}</strong></div>
      <div class="rn-detail-box"><span>Registration Date</span><strong>${escapeHtml(formatDateTime(student.createdAt))}</strong></div>
      <div class="rn-detail-box"><span>Account Status</span><strong>${student.isActive ? "Active" : "Inactive"}</strong></div>
      <div class="rn-detail-box"><span>Total Attempts</span><strong>${stuAttempts.length}</strong></div>
    `;
  }

  if ($("studentModalLevelsGrid")) {
    $("studentModalLevelsGrid").innerHTML = ["basic", "intermediate", "advanced"]
      .map((lvl) => {
        const cfg = ASSESSMENT_LEVELS[lvl];
        const summary = summarizeLevelForStudent(stuAttempts, lvl);
        return `
          <div class="rn-level-perf-card">
            <h4>${escapeHtml(cfg.label)} (${cfg.questionCount} Questions)</h4>
            <p>${escapeHtml(summary.latestScoreText)}</p>
          </div>
        `;
      })
      .join("");
  }

  if ($("studentModalAttemptsWrap")) {
    $("studentModalAttemptsWrap").innerHTML = buildAttemptsTableHtml(stuAttempts, false);
  }

  $("studentDetailModal")?.classList.remove("rn-hidden");
}

function closeStudentDetailModal() {
  $("studentDetailModal")?.classList.add("rn-hidden");
  state.selectedStudentUid = null;
}

async function handleAdminRetryEvaluation(attemptId) {
  if (!attemptId) return;
  const existing = state.attempts.find((a) => a.attemptId === attemptId);
  if (!existing || isAttemptEvaluated(existing)) return;
  if (state.attemptEvalStateById.get(attemptId)?.status === "evaluating") return;

  showError($("dashboardErrorBanner"), "");
  state.attemptEvalStateById.set(attemptId, { status: "evaluating", message: "" });
  renderFilteredViews();
  if (state.selectedStudentUid) openStudentDetailModal(state.selectedStudentUid);

  try {
    const adminUser = await requireAdminUser();
    const idToken = await adminUser.getIdToken();
    const res = await requestAttemptEvaluation(attemptId, idToken);

    state.attemptEvalStateById.delete(attemptId);
    if (res?.evaluation) {
      Object.assign(existing, {
        ...res.evaluation,
        attemptId,
        status: "evaluated"
      });
    }
    await loadAdminData();
    if (state.selectedStudentUid) openStudentDetailModal(state.selectedStudentUid);
    showInfo(
      $("dashboardInfoBanner"),
      `Evaluated attempt for ${existing.studentName || existing.studentEmail || attemptId} (${existing.score ?? 0} / ${existing.maxScore ?? 0}).`
    );
  } catch (err) {
    const msg = err?.message || "Failed to evaluate assessment attempt.";
    state.attemptEvalStateById.set(attemptId, { status: "failed", message: msg });
    showError($("dashboardErrorBanner"), msg);
    renderFilteredViews();
    if (state.selectedStudentUid) openStudentDetailModal(state.selectedStudentUid);
  }
}

function exportFilteredDataToExcel() {
  const filteredStudents = getFilteredStudents();
  const filteredAttempts = getFilteredAttempts(filteredStudents);

  const studentRows = filteredStudents.map((s) => {
    const stuAttempts = state.attemptsByUid.get(s.uid) || [];
    const basicSum = summarizeLevelForStudent(stuAttempts, "basic");
    const intSum = summarizeLevelForStudent(stuAttempts, "intermediate");
    const advSum = summarizeLevelForStudent(stuAttempts, "advanced");

    return {
      "Full Name": s.fullName,
      "Email": s.email,
      "Phone": s.phone || "",
      "Alternate Phone": s.alternatePhone || "",
      "Registered Course": s.courseTitle,
      "Course ID": s.courseId,
      "Registration Date": formatDateTime(s.createdAt),
      "Account Status": s.isActive ? "Active" : "Inactive",
      "Total Attempts": stuAttempts.length,
      "Basic (15 Questions)": basicSum.latestScoreText,
      "Intermediate (15 Questions)": intSum.latestScoreText,
      "Advanced (20 Questions)": advSum.latestScoreText
    };
  });

  const attemptRows = filteredAttempts.map((a) => {
    const m = formatAttemptMetrics(a);
    return {
      "Attempt ID": a.attemptId,
      "Student Name": a.studentName,
      "Student Email": a.studentEmail,
      "Course": a.courseTitle || a.courseId,
      "Level": ASSESSMENT_LEVELS[a.level]?.label || a.level,
      "Total Questions": a.totalQuestions,
      "Answered": m.answeredText,
      "Unanswered": m.unansweredText,
      "MCQ Score": m.mcqScoreText,
      "Coding Score": m.codingScoreText,
      "Combined Score": m.scoreText,
      "Maximum Marks": m.maxScoreText,
      "Coding Submission Status": m.codingSubStatusText,
      "Correct Answers": m.correctText,
      "Incorrect Answers": m.incorrectText,
      "Percentage": m.percentageText,
      "Time Taken": formatDuration(a.durationSeconds),
      "Assessment Date": formatDateTime(a.submittedAt || a.startedAtIso),
      "Status": m.statusLabel
    };
  });

  const dateStamp = new Date().toISOString().slice(0, 10);

  if (typeof window.XLSX !== "undefined" && window.XLSX?.utils) {
    const wb = window.XLSX.utils.book_new();
    const wsStudents = window.XLSX.utils.json_to_sheet(
      studentRows.length ? studentRows : [{ Info: "No matching students" }]
    );
    const wsAttempts = window.XLSX.utils.json_to_sheet(
      attemptRows.length ? attemptRows : [{ Info: "No matching assessment attempts" }]
    );
    window.XLSX.utils.book_append_sheet(wb, wsStudents, "Students");
    window.XLSX.utils.book_append_sheet(wb, wsAttempts, "Assessment Attempts");
    window.XLSX.writeFile(wb, `rohil-nextgen-students-${dateStamp}.xlsx`);
    return;
  }

  // Fallback UTF-8 CSV download if SheetJS CDN is unavailable offline
  const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const headers = Object.keys(studentRows[0] || { "Full Name": "" });
  const csvLines = [headers.map(escapeCsv).join(",")];
  studentRows.forEach((row) => csvLines.push(headers.map((h) => escapeCsv(row[h])).join(",")));
  const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `rohil-nextgen-students-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function loadAdminData() {
  showError($("dashboardErrorBanner"), "");
  showInfo($("dashboardInfoBanner"), "Loading students, assessment attempts, and question bank from Cloud Firestore...");

  const refreshBtn = $("refreshDataBtn");
  if (refreshBtn) refreshBtn.disabled = true;

  try {
    await requireAdminUser();
    const [studentsSnap, attemptsSnap] = await Promise.all([
      getDocs(collection(db, COLLECTIONS.students)),
      getDocs(collection(db, COLLECTIONS.assessmentAttempts))
    ]);

    const students = studentsSnap.docs.map(sanitizeStudentDoc);
    students.sort((a, b) => (toJsDate(b.createdAt)?.getTime() || 0) - (toJsDate(a.createdAt)?.getTime() || 0));

    const attempts = attemptsSnap.docs.map(sanitizeAttemptDoc);
    attempts.sort(
      (a, b) =>
        (toJsDate(b.submittedAt || b.startedAtIso)?.getTime() || 0) -
        (toJsDate(a.submittedAt || a.startedAtIso)?.getTime() || 0)
    );

    const byUid = new Map();
    attempts.forEach((a) => {
      if (!byUid.has(a.studentUid)) byUid.set(a.studentUid, []);
      byUid.get(a.studentUid).push(a);
    });

    state.students = students;
    state.attempts = attempts;
    state.attemptsByUid = byUid;

    showInfo($("dashboardInfoBanner"), "");
    populateCourseFilter();
    renderKpiSummary();
    renderFilteredViews();
    await loadQuestionsData();
    await loadEnquiriesData();
  } catch (err) {
    showInfo($("dashboardInfoBanner"), "");
    showError(
      $("dashboardErrorBanner"),
      err?.code === "permission-denied"
        ? "Permission denied reading Firestore. Confirm your account has custom claim admin: true and published rules allow admin reads."
        : err?.message || "Failed to load Firestore records."
    );
  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

function switchTab(tabId) {
  state.activeTab = tabId;
  const hideStudentChrome = tabId === "questionsTab" || tabId === "enquiriesTab";
  const titles = {
    overviewTab: "Dashboard Summary",
    studentsTab: "Registered Students",
    attemptsTab: "Assessment History",
    coursesTab: "Course Breakdown",
    questionsTab: "Question Management",
    enquiriesTab: "Chatbot Enquiries"
  };
  const subtitles = {
    overviewTab: "Manage registered students and monitor Basic, Intermediate & Advanced performance",
    studentsTab: "View registered student profiles and level-wise summaries",
    attemptsTab: "Monitor assessment submissions and evaluation status",
    coursesTab: "Track enrollment and assessment volume across all 22 courses",
    questionsTab: "Manage MCQs in questions, answer keys in questionKeys, and 22-course coverage",
    enquiriesTab: "Manage student enquiries collected from the website chatbot and share with HR"
  };

  document.querySelectorAll(".rn-tab-section").forEach((sec) => {
    sec.classList.toggle("rn-hidden", sec.id !== tabId);
  });
  document.querySelectorAll(".rn-nav-btn[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-tab") === tabId);
  });

  $("studentKpiSection")?.classList.toggle("rn-hidden", hideStudentChrome);
  $("studentFiltersSection")?.classList.toggle("rn-hidden", hideStudentChrome);
  $("exportExcelBtn")?.classList.toggle("rn-hidden", hideStudentChrome);

  if ($("topbarTitle")) $("topbarTitle").textContent = titles[tabId] || "Student Management";
  if ($("topbarSubtitle")) $("topbarSubtitle").textContent = subtitles[tabId] || "";
  closeSidebar();
}

function showWarning(el, message) {
  if (!el) return;
  if (!message) {
    el.classList.add("rn-hidden");
    el.innerHTML = "";
    return;
  }
  el.classList.remove("rn-hidden");
  el.innerHTML = `<i class="fas fa-triangle-exclamation" aria-hidden="true"></i><div>${escapeHtml(message)}</div>`;
}

async function requireAdminUser() {
  const current = auth.currentUser;
  if (!state.adminUser || !current || current.uid !== state.adminUser.uid) {
    throw new Error("Administrator session required. Please sign in again.");
  }
  const tokenResult = await current.getIdTokenResult();
  if (tokenResult?.claims?.admin !== true) {
    throw new Error("Access Denied: Missing admin: true custom claim.");
  }
  return current;
}

function sanitizeQuestionDoc(docSnap) {
  const d = docSnap.data() || {};
  const options = Array.isArray(d.options) ? d.options.slice(0, 4).map((o) => String(o ?? "")) : ["", "", "", ""];
  while (options.length < 4) options.push("");
  return {
    id: docSnap.id,
    courseId: String(d.courseId || ""),
    courseTitle: String(d.courseTitle || COURSE_BY_ID.get(d.courseId)?.title || d.courseId || ""),
    level: String(d.level || "basic").toLowerCase(),
    questionNumber: Number(d.questionNumber) || 0,
    questionText: String(d.questionText || ""),
    options,
    marks: typeof d.marks === "number" && d.marks > 0 ? d.marks : 1,
    isActive: d.isActive !== false,
    createdAt: d.createdAt || null,
    updatedAt: d.updatedAt || null
  };
}

function sanitizeQuestionKeyDoc(docSnap) {
  const d = docSnap.data() || {};
  return {
    questionId: String(d.questionId || docSnap.id),
    courseId: String(d.courseId || ""),
    level: String(d.level || "basic").toLowerCase(),
    correctIndex: typeof d.correctIndex === "number" ? d.correctIndex : Number(d.correctIndex),
    explanation: String(d.explanation || "").trim(),
    marks: typeof d.marks === "number" && d.marks > 0 ? d.marks : 1,
    updatedAt: d.updatedAt || null
  };
}

function populateQuestionCourseSelects() {
  const filterSel = $("qCourseFilter");
  if (filterSel) {
    const current = filterSel.value;
    const opts = [`<option value="">All ${APPROVED_COURSES.length} Courses</option>`];
    APPROVED_COURSES.forEach((c) => {
      opts.push(`<option value="${escapeHtml(c.courseId)}">${escapeHtml(c.title)}</option>`);
    });
    filterSel.innerHTML = opts.join("");
    if (current && COURSE_BY_ID.has(current)) filterSel.value = current;
  }

  const editorSel = $("qCourse");
  if (editorSel) {
    const current = editorSel.value;
    const opts = ['<option value="">-- Select Course --</option>'];
    APPROVED_COURSES.forEach((c) => {
      opts.push(`<option value="${escapeHtml(c.courseId)}">${escapeHtml(c.title)}</option>`);
    });
    editorSel.innerHTML = opts.join("");
    if (current && COURSE_BY_ID.has(current)) editorSel.value = current;
  }

  const codingEditorSel = $("cqCourse");
  if (codingEditorSel) {
    const current = codingEditorSel.value;
    const opts = ['<option value="">-- Select Course --</option>'];
    APPROVED_COURSES.forEach((c) => {
      opts.push(`<option value="${escapeHtml(c.courseId)}">${escapeHtml(c.title)}</option>`);
    });
    codingEditorSel.innerHTML = opts.join("");
    if (current && COURSE_BY_ID.has(current)) codingEditorSel.value = current;
  }
}

function sanitizeCodingQuestionDoc(docSnap) {
  const d = docSnap.data() || {};
  const sampleCases = Array.isArray(d.sampleCases)
    ? d.sampleCases.map((tc) => ({
        input: String(tc?.input ?? ""),
        expectedOutput: String(tc?.expectedOutput ?? tc?.expected_output ?? ""),
        weight: typeof tc?.weight === "number" && tc.weight > 0 ? tc.weight : 1
      }))
    : [];
  return {
    id: docSnap.id,
    courseId: String(d.courseId || ""),
    courseTitle: String(d.courseTitle || COURSE_BY_ID.get(d.courseId)?.title || d.courseId || ""),
    level: String(d.level || "basic").toLowerCase(),
    questionNumber: Number(d.questionNumber) || 0,
    title: String(d.title || ""),
    questionText: String(d.title || ""),
    description: String(d.description || ""),
    inputFormat: String(d.inputFormat || ""),
    outputFormat: String(d.outputFormat || ""),
    constraints: String(d.constraints || ""),
    sampleCases,
    allowedCompilers: Array.isArray(d.allowedCompilers) ? d.allowedCompilers.map(String) : [],
    marks: typeof d.marks === "number" && d.marks > 0 ? d.marks : 10,
    cpuTimeLimitSec: typeof d.cpuTimeLimitSec === "number" && d.cpuTimeLimitSec > 0 ? d.cpuTimeLimitSec : 2,
    memoryLimitKb: typeof d.memoryLimitKb === "number" && d.memoryLimitKb > 0 ? d.memoryLimitKb : 128000,
    isActive: d.isActive !== false,
    createdAt: d.createdAt || null,
    updatedAt: d.updatedAt || null
  };
}

function sanitizeCodingKeyDoc(docSnap) {
  const d = docSnap.data() || {};
  const hiddenCases = Array.isArray(d.hiddenCases)
    ? d.hiddenCases.map((tc) => ({
        input: String(tc?.input ?? ""),
        expectedOutput: String(tc?.expectedOutput ?? tc?.expected_output ?? ""),
        weight: typeof tc?.weight === "number" && tc.weight > 0 ? tc.weight : 1
      }))
    : [];
  return {
    codingQuestionId: String(d.codingQuestionId || docSnap.id),
    courseId: String(d.courseId || ""),
    level: String(d.level || "basic").toLowerCase(),
    hiddenCases,
    sampleSolution: String(d.sampleSolution ?? d.referenceSolution ?? "").trim(),
    solutionExplanation: String(d.solutionExplanation ?? d.explanation ?? "").trim(),
    updatedAt: d.updatedAt || null
  };
}

function getNextCodingQuestionNumber(courseId, level) {
  let maxNum = 0;
  state.codingQuestions.forEach((q) => {
    if (q.courseId === courseId && q.level === level && Number(q.questionNumber) > maxNum) {
      maxNum = Number(q.questionNumber);
    }
  });
  return maxNum + 1;
}

function resolveCourseInput(rawCourse) {
  const val = String(rawCourse ?? "").trim();
  if (!val) return null;
  if (COURSE_BY_ID.has(val)) return COURSE_BY_ID.get(val);
  return COURSE_BY_TITLE_LOWER.get(val.toLowerCase()) || null;
}

function getNextQuestionNumber(courseId, level, extraReserved = null) {
  let maxNum = 0;
  state.questions.forEach((q) => {
    if (q.courseId === courseId && q.level === level && Number(q.questionNumber) > maxNum) {
      maxNum = Number(q.questionNumber);
    }
  });
  if (extraReserved) {
    extraReserved.forEach((n) => {
      if (Number(n) > maxNum) maxNum = Number(n);
    });
  }
  return maxNum + 1;
}

function hasDuplicateQuestionNumber(courseId, level, questionNumber, excludeQuestionId = null) {
  const targetNum = Number(questionNumber);
  return state.questions.some(
    (q) =>
      q.id !== excludeQuestionId &&
      q.courseId === courseId &&
      q.level === level &&
      Number(q.questionNumber) === targetNum
  );
}

/**
 * Shared validator for both the Add/Edit Question modal and Excel/CSV Bulk Upload rows.
 */
function validateQuestionFields(
  raw,
  { excludeQuestionId = null, allowBlankQuestionNumber = false, extraUsedMap = null, expectedCourseId = null } = {}
) {
  const errors = [];
  const course = resolveCourseInput(raw.course);
  if (!course) {
    errors.push("Course must match an approved course ID or exact course title.");
  } else if (expectedCourseId && course.courseId !== expectedCourseId) {
    const expectedCourse = COURSE_BY_ID.get(expectedCourseId);
    errors.push(
      `Course mismatch: row belongs to "${course.title}" (${course.courseId}), expected "${expectedCourse?.title || expectedCourseId}" (${expectedCourseId}).`
    );
  }

  const level = String(raw.level ?? "").trim().toLowerCase();
  if (!ASSESSMENT_LEVELS[level]) {
    errors.push("Level must be basic, intermediate, or advanced.");
  }

  const questionText = String(raw.questionText ?? "").trim();
  if (!questionText) {
    errors.push("Question text is required.");
  }

  const rawOptions = [raw.optionA, raw.optionB, raw.optionC, raw.optionD];
  const options = rawOptions.map((opt) => String(opt ?? "").trim());
  if (options.length !== 4 || options.some((opt) => !opt)) {
    errors.push("All four non-empty options (Option A, B, C, D) are required.");
  }

  let correctIndex = -1;
  if (typeof raw.correctIndex === "number" && Number.isInteger(raw.correctIndex) && raw.correctIndex >= 0 && raw.correctIndex <= 3) {
    correctIndex = raw.correctIndex;
  } else {
    const rawCorrect = String(raw.correctOption ?? "").trim().toUpperCase();
    const letterIdx = OPTION_LETTERS.indexOf(rawCorrect);
    if (letterIdx !== -1) {
      correctIndex = letterIdx;
    } else if (/^[0-3]$/.test(String(raw.correctIndex ?? ""))) {
      correctIndex = Number(raw.correctIndex);
    } else {
      errors.push("Correct answer must be A, B, C, or D.");
    }
  }

  const rawMarksStr = String(raw.marks ?? "").trim();
  const marks = rawMarksStr === "" ? 1 : Number(rawMarksStr);
  if (!Number.isFinite(marks) || marks <= 0) {
    errors.push("Marks must be a positive number.");
  }

  let isActive = true;
  if (typeof raw.isActive === "boolean") {
    isActive = raw.isActive;
  } else {
    const statusRaw = String(raw.isActive ?? "true").trim().toLowerCase();
    if (["true", "active", "1", "yes", ""].includes(statusRaw)) {
      isActive = true;
    } else if (["false", "inactive", "0", "no"].includes(statusRaw)) {
      isActive = false;
    } else {
      errors.push("Status must be Active/true or Inactive/false.");
    }
  }

  let questionNumber = null;
  const rawNumStr = String(raw.questionNumber ?? "").trim();
  const pairKey = course && ASSESSMENT_LEVELS[level] ? `${course.courseId}::${level}` : null;
  const extraSet = pairKey && extraUsedMap ? (extraUsedMap.get(pairKey) || new Set()) : null;

  if (rawNumStr === "") {
    if (allowBlankQuestionNumber && course && ASSESSMENT_LEVELS[level]) {
      questionNumber = getNextQuestionNumber(course.courseId, level, extraSet);
    } else {
      errors.push("Question number is required and must be a positive whole number.");
    }
  } else {
    const parsedNum = Number(rawNumStr);
    if (!Number.isInteger(parsedNum) || parsedNum < 1) {
      errors.push("Question number must be a positive whole number.");
    } else {
      questionNumber = parsedNum;
      if (course && ASSESSMENT_LEVELS[level]) {
        if (hasDuplicateQuestionNumber(course.courseId, level, parsedNum, excludeQuestionId)) {
          errors.push(`Question #${parsedNum} already exists for ${course.title} (${ASSESSMENT_LEVELS[level].label}).`);
        } else if (extraSet && extraSet.has(parsedNum)) {
          errors.push(`Duplicate Question #${parsedNum} in upload file for ${course.title} (${ASSESSMENT_LEVELS[level].label}).`);
        }
      }
    }
  }

  if (!errors.length && pairKey && extraUsedMap && questionNumber !== null) {
    if (!extraUsedMap.has(pairKey)) extraUsedMap.set(pairKey, new Set());
    extraUsedMap.get(pairKey).add(questionNumber);
  }

  return {
    valid: errors.length === 0,
    errors,
    data: errors.length
      ? null
      : {
        courseId: course.courseId,
        courseTitle: course.title,
        level,
        questionNumber,
        questionText,
        options,
        marks,
        isActive,
        correctIndex,
        explanation: String(raw.explanation ?? "").trim()
      }
  };
}

function buildQuestionDocPayload(validData, { isNew = false } = {}) {
  const payload = {
    courseId: validData.courseId,
    courseTitle: validData.courseTitle,
    level: validData.level,
    questionNumber: validData.questionNumber,
    questionText: validData.questionText,
    options: validData.options.slice(0, 4).map(String),
    marks: validData.marks,
    isActive: Boolean(validData.isActive),
    updatedAt: serverTimestamp()
  };
  if (isNew) payload.createdAt = serverTimestamp();
  return payload;
}

function buildQuestionKeyPayload(questionId, validData) {
  const payload = {
    questionId,
    courseId: validData.courseId,
    level: validData.level,
    correctIndex: validData.correctIndex,
    marks: validData.marks,
    updatedAt: serverTimestamp()
  };
  if (validData.explanation) {
    payload.explanation = validData.explanation;
  } else {
    payload.explanation = "";
  }
  return payload;
}

async function loadQuestionsData() {
  showWarning($("questionsPermissionNotice"), "");
  showInfo($("questionsLoadingBanner"), "Loading MCQ questions and answer keys...");
  state.questionsActiveOnlyFallback = false;

  try {
    await requireAdminUser();
    let questionsSnap;
    try {
      questionsSnap = await getDocs(collection(db, COLLECTIONS.questions));
    } catch (qErr) {
      if (qErr?.code === "permission-denied") {
        // Fallback so active questions still load when firestore.rules only allows isActive == true reads
        state.questionsActiveOnlyFallback = true;
        questionsSnap = await getDocs(
          query(collection(db, COLLECTIONS.questions), where("isActive", "==", true))
        );
      } else {
        throw qErr;
      }
    }

    const keysSnap = await getDocs(collection(db, QUESTION_KEYS_COLLECTION));
    const keysMap = new Map();
    keysSnap.docs.forEach((d) => {
      const sanitized = sanitizeQuestionKeyDoc(d);
      keysMap.set(d.id, sanitized);
    });

    const questions = questionsSnap.docs.map(sanitizeQuestionDoc);
    questions.sort((a, b) => {
      const courseCmp = a.courseTitle.localeCompare(b.courseTitle);
      if (courseCmp !== 0) return courseCmp;
      const lvlOrder = { basic: 1, intermediate: 2, advanced: 3 };
      const lvlCmp = (lvlOrder[a.level] || 9) - (lvlOrder[b.level] || 9);
      if (lvlCmp !== 0) return lvlCmp;
      return a.questionNumber - b.questionNumber;
    });

    state.questions = questions;
    state.questionKeysById = keysMap;

    // Also load Coding Questions & Coding Hidden Keys cleanly
    let codingSnap;
    try {
      codingSnap = await getDocs(collection(db, COLLECTIONS.codingQuestions));
    } catch (cErr) {
      if (cErr?.code === "permission-denied") {
        codingSnap = await getDocs(
          query(collection(db, COLLECTIONS.codingQuestions), where("isActive", "==", true))
        ).catch(() => ({ docs: [] }));
      } else {
        codingSnap = { docs: [] };
      }
    }

    const codingKeysSnap = await getDocs(collection(db, CODING_KEYS_COLLECTION)).catch(() => ({ docs: [] }));
    const codingKeysMap = new Map();
    (codingKeysSnap.docs || []).forEach((d) => {
      codingKeysMap.set(d.id, sanitizeCodingKeyDoc(d));
    });

    const codingQuestions = (codingSnap.docs || []).map(sanitizeCodingQuestionDoc);
    codingQuestions.sort((a, b) => {
      const courseCmp = a.courseTitle.localeCompare(b.courseTitle);
      if (courseCmp !== 0) return courseCmp;
      const lvlOrder = { basic: 1, intermediate: 2, advanced: 3 };
      const lvlCmp = (lvlOrder[a.level] || 9) - (lvlOrder[b.level] || 9);
      if (lvlCmp !== 0) return lvlCmp;
      return a.questionNumber - b.questionNumber;
    });
    state.codingQuestions = codingQuestions;
    state.codingQuestionKeysById = codingKeysMap;

    // Optionally prefetch dynamic compilers from Worker for coding editor UI
    try {
      const adm = auth.currentUser;
      if (adm?.getIdToken) {
        const compRes = await fetchSupportedCompilers(await adm.getIdToken());
        if (Array.isArray(compRes?.compilers)) state.availableCompilers = compRes.compilers;
      }
    } catch {
      // Optional UI convenience only; fallback comma-separated compiler IDs remain usable
    }

    showInfo($("questionsLoadingBanner"), "");
    if (state.questionsActiveOnlyFallback) {
      showWarning(
        $("questionsPermissionNotice"),
        "Showing active questions only: published Firestore security rules currently restrict question reads to isActive == true and block question deletion until updated and deployed."
      );
    }

    populateQuestionCourseSelects();
    renderQuestionViewMode();
  } catch (err) {
    showInfo($("questionsLoadingBanner"), "");
    showWarning(
      $("questionsPermissionNotice"),
      err?.code === "permission-denied"
        ? "Permission denied reading questions or questionKeys. Confirm admin: true custom claim and Firestore rules."
        : err?.message || "Unable to load Question Management data."
    );
  }
}

function getActiveQuestionDataset() {
  return state.questionMode === "coding" ? state.codingQuestions : state.questions;
}

function setQuestionMode(mode) {
  state.questionMode = mode === "coding" ? "coding" : "mcq";
  const isCoding = state.questionMode === "coding";

  $("qModeMcqBtn")?.classList.toggle("rn-btn-primary", !isCoding);
  $("qModeMcqBtn")?.classList.toggle("rn-btn-secondary", isCoding);
  $("qModeCodingBtn")?.classList.toggle("rn-btn-primary", isCoding);
  $("qModeCodingBtn")?.classList.toggle("rn-btn-secondary", !isCoding);

  $("downloadQuestionTemplateBtn")?.classList.toggle("rn-hidden", isCoding);
  $("openBulkUploadBtn")?.classList.toggle("rn-hidden", isCoding);
  $("openAddQuestionBtn")?.classList.toggle("rn-hidden", isCoding);
  $("openCodingImportBtn")?.classList.toggle("rn-hidden", !isCoding);
  $("openAddCodingQuestionBtn")?.classList.toggle("rn-hidden", !isCoding);

  renderQuestionViewMode();
}

function computeCourseQuestionStats(courseId = null) {
  const dataset = getActiveQuestionDataset();
  const list = courseId ? dataset.filter((q) => q.courseId === courseId) : dataset;
  const stats = { total: list.length, active: 0, inactive: 0, basic: 0, intermediate: 0, advanced: 0 };
  list.forEach((q) => {
    if (q.isActive) stats.active += 1;
    else stats.inactive += 1;
    if (q.level === "basic") stats.basic += 1;
    else if (q.level === "intermediate") stats.intermediate += 1;
    else if (q.level === "advanced") stats.advanced += 1;
  });
  return stats;
}

function renderQuestionCourseCards() {
  const grid = $("qCourseCardsGrid");
  if (!grid) return;

  grid.innerHTML = APPROVED_COURSES.map((course) => {
    const s = computeCourseQuestionStats(course.courseId);
    return `
      <button type="button" class="rn-q-course-card" data-q-course-select="${escapeHtml(course.courseId)}">
        <div class="rn-q-card-head">
          <div class="rn-q-card-title">${escapeHtml(course.title)}</div>
          <span class="rn-q-card-total">${s.total} Total</span>
        </div>
        <div class="rn-q-card-stats">
          <div class="rn-q-card-stat"><span>Active</span><strong>${s.active}</strong></div>
          <div class="rn-q-card-stat"><span>Inactive</span><strong>${s.inactive}</strong></div>
        </div>
        <div class="rn-q-card-levels">
          <div class="rn-q-card-lvl"><span>Basic</span><strong>${s.basic}</strong></div>
          <div class="rn-q-card-lvl"><span>Interm.</span><strong>${s.intermediate}</strong></div>
          <div class="rn-q-card-lvl"><span>Adv.</span><strong>${s.advanced}</strong></div>
        </div>
      </button>
    `;
  }).join("");
}

function renderQuestionViewMode() {
  const selectedCourse = state.selectedQuestionCourseId
    ? COURSE_BY_ID.get(state.selectedQuestionCourseId) || null
    : null;
  if (state.selectedQuestionCourseId && !selectedCourse) {
    state.selectedQuestionCourseId = null;
  }
  const isCoding = state.questionMode === "coding";

  $("qSelectedCourseBar")?.classList.toggle("rn-hidden", !selectedCourse);
  $("qCoursesCardsSection")?.classList.toggle("rn-hidden", Boolean(selectedCourse));
  $("qCourseCoverageSection")?.classList.toggle("rn-hidden", Boolean(selectedCourse));

  if (selectedCourse) {
    if ($("qBreadcrumbCourseName")) $("qBreadcrumbCourseName").textContent = selectedCourse.title;
    if ($("qBankHeading")) {
      $("qBankHeading").textContent = `${selectedCourse.title} — ${isCoding ? "Coding Question Bank" : "Question Bank"}`;
    }
    if ($("qBankSubheading")) {
      $("qBankSubheading").textContent = isCoding
        ? `Showing coding challenges, test case counts, and filters exclusively for ${selectedCourse.title}.`
        : `Showing questions, counts, and filters exclusively for ${selectedCourse.title}.`;
    }
    if ($("qCourseFilter")) {
      $("qCourseFilter").value = selectedCourse.courseId;
      $("qCourseFilter").disabled = true;
    }
  } else {
    if ($("qBankHeading")) {
      $("qBankHeading").textContent = isCoding ? "Coding Question Bank & Filters" : "Question Bank & Filters";
    }
    if ($("qBankSubheading")) {
      $("qBankSubheading").innerHTML = isCoding
        ? "Manage multi-language coding challenges across all 22 courses (Basic: 3, Intermediate: 3, Advanced: 3). Hidden test cases are stored separately in <code>codingQuestionKeys</code>."
        : "Manage MCQs across all 22 courses and Basic (15), Intermediate (15), and Advanced (20) levels. Answer keys are stored separately in <code>questionKeys</code>.";
    }
    if ($("qCourseFilter")) {
      $("qCourseFilter").disabled = false;
    }
  }

  renderQuestionKpis();
  renderQuestionCourseCards();
  renderFilteredQuestions();
  renderCourseCoverage();
}

function selectQuestionCourse(courseId) {
  state.selectedQuestionCourseId = courseId && COURSE_BY_ID.has(courseId) ? courseId : null;
  if ($("qSearchInput")) $("qSearchInput").value = "";
  if ($("qLevelFilter")) $("qLevelFilter").value = "";
  if ($("qStatusFilter")) $("qStatusFilter").value = "all";
  if ($("qCourseFilter")) $("qCourseFilter").value = state.selectedQuestionCourseId || "";
  renderQuestionViewMode();
}

function renderQuestionKpis() {
  const stats = computeCourseQuestionStats(state.selectedQuestionCourseId);

  if ($("qKpiTotal")) $("qKpiTotal").textContent = String(stats.total);
  if ($("qKpiActive")) $("qKpiActive").textContent = String(stats.active);
  if ($("qKpiInactive")) $("qKpiInactive").textContent = String(stats.inactive);
  if ($("qKpiBasic")) $("qKpiBasic").textContent = String(stats.basic);
  if ($("qKpiIntermediate")) $("qKpiIntermediate").textContent = String(stats.intermediate);
  if ($("qKpiAdvanced")) $("qKpiAdvanced").textContent = String(stats.advanced);
}

function getFilteredQuestions() {
  const search = ($("qSearchInput")?.value || "").trim().toLowerCase();
  const courseFilter = state.selectedQuestionCourseId || $("qCourseFilter")?.value || "";
  const levelFilter = $("qLevelFilter")?.value || "";
  const statusFilter = $("qStatusFilter")?.value || "all";
  const isCoding = state.questionMode === "coding";
  const dataset = getActiveQuestionDataset();

  return dataset.filter((q) => {
    if (search) {
      const hay = isCoding
        ? `${q.title || ""} ${q.description || ""}`.toLowerCase()
        : String(q.questionText || "").toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (courseFilter && q.courseId !== courseFilter) return false;
    if (levelFilter && q.level !== levelFilter) return false;
    if (statusFilter === "active" && !q.isActive) return false;
    if (statusFilter === "inactive" && q.isActive) return false;
    return true;
  });
}

function renderFilteredQuestions() {
  const filtered = getFilteredQuestions();
  const isCoding = state.questionMode === "coding";
  const dataset = getActiveQuestionDataset();
  const selectedCourse = state.selectedQuestionCourseId ? COURSE_BY_ID.get(state.selectedQuestionCourseId) : null;
  const scopedTotal = selectedCourse
    ? dataset.filter((q) => q.courseId === selectedCourse.courseId).length
    : dataset.length;
  const noun = isCoding ? "coding questions" : "questions";

  if ($("qFilterSummaryText")) {
    $("qFilterSummaryText").textContent = selectedCourse
      ? `Showing ${filtered.length} of ${scopedTotal} ${noun} for ${selectedCourse.title}.`
      : `Showing ${filtered.length} of ${dataset.length} loaded ${noun}.`;
  }

  const wrap = $("questionsTableWrap");
  if (!wrap) return;

  if (!filtered.length) {
    if (selectedCourse && scopedTotal === 0) {
      wrap.innerHTML = `<div class="rn-empty-state">No ${noun} added for this course yet.</div>`;
    } else if (selectedCourse) {
      wrap.innerHTML = `<div class="rn-empty-state">No ${noun} match the current filters for ${escapeHtml(selectedCourse.title)}.</div>`;
    } else {
      wrap.innerHTML = isCoding
        ? '<div class="rn-empty-state">No coding questions match the current filters, or none have been added yet. Use <strong>Add Coding Question</strong> to create one.</div>'
        : '<div class="rn-empty-state">No questions match the current filters, or no questions have been added yet. Use <strong>Add Question</strong> or <strong>Bulk Upload</strong> to create questions.</div>';
    }
    return;
  }

  const rowsHtml = filtered
    .map((q) => {
      const levelLabel = ASSESSMENT_LEVELS[q.level]?.label || q.level;
      const statusBadge = q.isActive
        ? '<span class="rn-badge rn-badge-active">Active</span>'
        : '<span class="rn-badge rn-badge-inactive">Inactive</span>';
      const toggleLabel = q.isActive ? "Deactivate" : "Activate";

      let previewCellHtml = "";
      if (isCoding) {
        const keyDoc = state.codingQuestionKeysById.get(q.id);
        const hiddenCount = Array.isArray(keyDoc?.hiddenCases)
          ? keyDoc.hiddenCases.length
          : q.hiddenCaseCount || 0;
        const sampleCount = Array.isArray(q.sampleCases) ? q.sampleCases.length : 0;
        const titleSnippet = q.title.length > 90 ? `${q.title.slice(0, 90)}...` : q.title;
        previewCellHtml = `
          <div><strong>${escapeHtml(titleSnippet)}</strong></div>
          <small style="color: var(--rn-muted);">${sampleCount} sample · ${hiddenCount} hidden case(s)</small>
        `;
      } else {
        const snippet = q.questionText.length > 110 ? `${q.questionText.slice(0, 110)}...` : q.questionText;
        previewCellHtml = escapeHtml(snippet);
      }

      return `
        <tr>
          <td><strong>#${q.questionNumber}</strong></td>
          <td>${escapeHtml(q.courseTitle)}</td>
          <td><span class="rn-badge rn-badge-neutral">${escapeHtml(levelLabel)}</span></td>
          <td class="rn-q-preview-cell">${previewCellHtml}</td>
          <td>${escapeHtml(q.marks)}</td>
          <td>${statusBadge}</td>
          <td>
            <div class="rn-action-group">
              <button type="button" class="rn-btn rn-btn-secondary rn-btn-sm" data-q-action="view" data-qid="${escapeHtml(q.id)}">View</button>
              <button type="button" class="rn-btn rn-btn-secondary rn-btn-sm" data-q-action="edit" data-qid="${escapeHtml(q.id)}">Edit</button>
              <button type="button" class="rn-btn rn-btn-secondary rn-btn-sm" data-q-action="toggle" data-qid="${escapeHtml(q.id)}">${toggleLabel}</button>
              <button type="button" class="rn-btn rn-btn-danger rn-btn-sm" data-q-action="delete" data-qid="${escapeHtml(q.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  wrap.innerHTML = `
    <table class="rn-table">
      <thead>
        <tr>
          <th>Question #</th>
          <th>Course</th>
          <th>Level</th>
          <th>${isCoding ? "Coding Challenge" : "Question"}</th>
          <th>Marks</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

function renderCourseCoverage() {
  const wrap = $("courseCoverageWrap");
  if (!wrap) return;

  const isCoding = state.questionMode === "coding";
  const dataset = getActiveQuestionDataset();
  const countsByCourse = new Map(
    APPROVED_COURSES.map((c) => [c.courseId, { basic: 0, intermediate: 0, advanced: 0, inactive: 0 }])
  );

  dataset.forEach((q) => {
    const entry = countsByCourse.get(q.courseId);
    if (!entry) return;
    if (!q.isActive) {
      entry.inactive += 1;
      return;
    }
    if (q.level === "basic") entry.basic += 1;
    else if (q.level === "intermediate") entry.intermediate += 1;
    else if (q.level === "advanced") entry.advanced += 1;
  });

  const reqBasic = isCoding
    ? ASSESSMENT_LEVELS.basic.codingQuestionCount || 3
    : ASSESSMENT_LEVELS.basic.questionCount;
  const reqInt = isCoding
    ? ASSESSMENT_LEVELS.intermediate.codingQuestionCount || 3
    : ASSESSMENT_LEVELS.intermediate.questionCount;
  const reqAdv = isCoding
    ? ASSESSMENT_LEVELS.advanced.codingQuestionCount || 3
    : ASSESSMENT_LEVELS.advanced.questionCount;
  const reqTotal = reqBasic + reqInt + reqAdv;

  const rowsHtml = APPROVED_COURSES.map((course) => {
    const c = countsByCourse.get(course.courseId);
    const activeTotal = c.basic + c.intermediate + c.advanced;
    const cappedTotal = Math.min(c.basic, reqBasic) + Math.min(c.intermediate, reqInt) + Math.min(c.advanced, reqAdv);
    const pct = Math.round((cappedTotal / reqTotal) * 100);
    const isReady = c.basic >= reqBasic && c.intermediate >= reqInt && c.advanced >= reqAdv;
    const statusBadge = isReady
      ? '<span class="rn-badge rn-badge-active">Ready</span>'
      : '<span class="rn-badge rn-badge-pending">Incomplete</span>';

    return `
      <tr>
        <td><strong>${escapeHtml(course.title)}</strong><br><small style="color: var(--rn-muted);">${escapeHtml(course.courseId)}</small></td>
        <td>${c.basic} / ${reqBasic}</td>
        <td>${c.intermediate} / ${reqInt}</td>
        <td>${c.advanced} / ${reqAdv}</td>
        <td><strong>${activeTotal}</strong> / ${reqTotal}${c.inactive ? ` <small style="color: var(--rn-muted);">(${c.inactive} inactive)</small>` : ""}</td>
        <td class="rn-coverage-bar-cell">
          <div class="rn-progress-meta"><span>${pct}%</span><span>${cappedTotal}/${reqTotal} target</span></div>
          <div class="rn-progress-track">
            <div class="rn-progress-fill ${isReady ? "is-ready" : ""}" style="width: ${pct}%;"></div>
          </div>
        </td>
        <td>${statusBadge}</td>
      </tr>
    `;
  }).join("");

  wrap.innerHTML = `
    <table class="rn-table">
      <thead>
        <tr>
          <th>Course</th>
          <th>Basic (Req ${reqBasic})</th>
          <th>Intermediate (Req ${reqInt})</th>
          <th>Advanced (Req ${reqAdv})</th>
          <th>Active Total (Req ${reqTotal})</th>
          <th>Completion</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

function updateSuggestedQuestionNumberIfAdding() {
  if ($("qEditId")?.value) return;
  const courseId = $("qCourse")?.value || "";
  const level = $("qLevel")?.value || "basic";
  if (!courseId || !ASSESSMENT_LEVELS[level]) return;
  if ($("qNumber")) {
    $("qNumber").value = String(getNextQuestionNumber(courseId, level));
  }
}

function openQuestionEditorModal(questionId = null) {
  showError($("questionEditorError"), "");
  populateQuestionCourseSelects();

  const existing = questionId ? state.questions.find((q) => q.id === questionId) : null;
  if ($("qEditId")) $("qEditId").value = existing ? existing.id : "";
  if ($("questionEditorTitle")) {
    $("questionEditorTitle").textContent = existing ? `Edit Question #${existing.questionNumber}` : "Add New Question";
  }

  if (existing) {
    const keyDoc = state.questionKeysById.get(existing.id);
    if ($("qCourse")) {
      $("qCourse").value = existing.courseId;
      $("qCourse").disabled = false;
    }
    if ($("qLevel")) $("qLevel").value = existing.level;
    if ($("qNumber")) $("qNumber").value = String(existing.questionNumber);
    if ($("qMarks")) $("qMarks").value = String(existing.marks);
    if ($("qText")) $("qText").value = existing.questionText;
    if ($("qOptionA")) $("qOptionA").value = existing.options[0] || "";
    if ($("qOptionB")) $("qOptionB").value = existing.options[1] || "";
    if ($("qOptionC")) $("qOptionC").value = existing.options[2] || "";
    if ($("qOptionD")) $("qOptionD").value = existing.options[3] || "";
    if ($("qCorrectOption")) {
      const idx = keyDoc?.correctIndex;
      $("qCorrectOption").value = idx >= 0 && idx <= 3 ? String(idx) : "";
    }
    if ($("qExplanation")) $("qExplanation").value = keyDoc?.explanation || "";
    if ($("qStatus")) $("qStatus").value = existing.isActive ? "true" : "false";
  } else {
    $("questionEditorForm")?.reset();
    if ($("qExplanation")) $("qExplanation").value = "";
    const lockedCourseId = state.selectedQuestionCourseId || "";
    const defaultCourse = lockedCourseId || $("qCourseFilter")?.value || APPROVED_COURSES[0]?.courseId || "";
    const defaultLevel = $("qLevelFilter")?.value || "basic";
    if ($("qCourse")) {
      $("qCourse").value = defaultCourse;
      $("qCourse").disabled = Boolean(lockedCourseId);
    }
    if ($("qLevel")) $("qLevel").value = defaultLevel;
    if ($("qMarks")) $("qMarks").value = "1";
    if ($("qStatus")) $("qStatus").value = "true";
    updateSuggestedQuestionNumberIfAdding();
  }

  $("questionEditorModal")?.classList.remove("rn-hidden");
}

function closeQuestionEditorModal() {
  if ($("qCourse")) $("qCourse").disabled = false;
  $("questionEditorModal")?.classList.add("rn-hidden");
  showError($("questionEditorError"), "");
}

async function handleQuestionEditorSubmit(e) {
  e.preventDefault();
  if (state.isSavingQuestion) return;

  showError($("questionEditorError"), "");
  const editId = ($("qEditId")?.value || "").trim() || null;

  const check = validateQuestionFields(
    {
      course: !editId && state.selectedQuestionCourseId ? state.selectedQuestionCourseId : $("qCourse")?.value,
      level: $("qLevel")?.value,
      questionNumber: $("qNumber")?.value,
      questionText: $("qText")?.value,
      optionA: $("qOptionA")?.value,
      optionB: $("qOptionB")?.value,
      optionC: $("qOptionC")?.value,
      optionD: $("qOptionD")?.value,
      correctIndex: $("qCorrectOption")?.value === "" ? -1 : Number($("qCorrectOption")?.value),
      explanation: $("qExplanation")?.value || "",
      marks: $("qMarks")?.value,
      isActive: $("qStatus")?.value
    },
    {
      excludeQuestionId: editId,
      expectedCourseId: !editId && state.selectedQuestionCourseId ? state.selectedQuestionCourseId : null
    }
  );

  if (!check.valid) {
    showError($("questionEditorError"), check.errors.join(" "));
    return;
  }

  const saveBtn = $("saveQuestionBtn");
  state.isSavingQuestion = true;
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";
  }

  try {
    await requireAdminUser();
    const targetRef = editId
      ? doc(db, COLLECTIONS.questions, editId)
      : doc(collection(db, COLLECTIONS.questions));
    const questionId = targetRef.id;
    const keyRef = doc(db, QUESTION_KEYS_COLLECTION, questionId);

    const batch = writeBatch(db);
    batch.set(targetRef, buildQuestionDocPayload(check.data, { isNew: !editId }), { merge: Boolean(editId) });
    batch.set(keyRef, buildQuestionKeyPayload(questionId, check.data));
    await batch.commit();

    closeQuestionEditorModal();
    await loadQuestionsData();
    showInfo(
      $("dashboardInfoBanner"),
      editId
        ? `Updated question #${check.data.questionNumber} and answer key (${questionId}).`
        : `Created question #${check.data.questionNumber} and answer key (${questionId}).`
    );
  } catch (err) {
    showError($("questionEditorError"), err?.message || "Failed to save question and answer key.");
  } finally {
    state.isSavingQuestion = false;
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<i class="fas fa-floppy-disk" aria-hidden="true"></i> Save Question';
    }
  }
}

function openCodingQuestionViewModal(q) {
  const keyDoc = state.codingQuestionKeysById.get(q.id);
  const levelLabel = ASSESSMENT_LEVELS[q.level]?.label || q.level;
  const hiddenCases = Array.isArray(keyDoc?.hiddenCases) ? keyDoc.hiddenCases : [];
  const sampleCases = Array.isArray(q.sampleCases) ? q.sampleCases : [];

  if ($("questionViewTitle")) $("questionViewTitle").textContent = `Coding #${q.questionNumber}: ${q.title} (${levelLabel})`;
  if ($("questionViewSubtitle")) $("questionViewSubtitle").textContent = `${q.courseTitle} · ID: ${q.id}`;

  const renderCasesHtml = (list, labelPrefix) =>
    list.length
      ? list
          .map(
            (tc, idx) => `
          <div class="rn-q-option-item" style="flex-direction: column; align-items: flex-start; gap: 4px;">
            <div><strong>${labelPrefix} #${idx + 1}</strong> · Weight: ${escapeHtml(tc.weight ?? 1)}</div>
            <div><small><strong>Input:</strong></small> <code style="white-space: pre-wrap;">${escapeHtml(tc.input || "(empty)")}</code></div>
            <div><small><strong>Expected Output:</strong></small> <code style="white-space: pre-wrap;">${escapeHtml(tc.expectedOutput || "")}</code></div>
            ${tc.explanation ? `<div><small><strong>Explanation:</strong> ${escapeHtml(tc.explanation)}</small></div>` : ""}
          </div>`
          )
          .join("")
      : '<div class="rn-empty-state" style="padding: 12px;">None configured.</div>';

  if ($("questionViewBody")) {
    $("questionViewBody").innerHTML = `
      <div class="rn-detail-grid" style="margin-bottom: 16px;">
        <div class="rn-detail-box"><span>Course</span><strong>${escapeHtml(q.courseTitle)}</strong></div>
        <div class="rn-detail-box"><span>Level</span><strong>${escapeHtml(levelLabel)}</strong></div>
        <div class="rn-detail-box"><span>Marks</span><strong>${escapeHtml(q.marks)}</strong></div>
        <div class="rn-detail-box"><span>Status</span><strong>${q.isActive ? "Active" : "Inactive"}</strong></div>
        <div class="rn-detail-box"><span>CPU / Memory Limit</span><strong>${escapeHtml(q.cpuLimit)}s / ${escapeHtml(q.memoryLimit)} MB</strong></div>
        <div class="rn-detail-box"><span>Allowed Compilers</span><strong>${q.allowedCompilers?.length ? escapeHtml(q.allowedCompilers.join(", ")) : "All OnlineCompiler languages"}</strong></div>
      </div>
      <div class="rn-detail-box" style="margin-bottom: 12px;">
        <span>Problem Statement</span>
        <strong style="white-space: pre-wrap;">${escapeHtml(q.description)}</strong>
      </div>
      ${q.inputFormat ? `<div class="rn-detail-box" style="margin-bottom: 10px;"><span>Input Format</span><strong style="white-space: pre-wrap;">${escapeHtml(q.inputFormat)}</strong></div>` : ""}
      ${q.outputFormat ? `<div class="rn-detail-box" style="margin-bottom: 10px;"><span>Output Format</span><strong style="white-space: pre-wrap;">${escapeHtml(q.outputFormat)}</strong></div>` : ""}
      ${q.constraints ? `<div class="rn-detail-box" style="margin-bottom: 12px;"><span>Constraints</span><strong style="white-space: pre-wrap;">${escapeHtml(q.constraints)}</strong></div>` : ""}
      <h4 style="font-size: 0.95rem; margin-bottom: 6px;">Sample Test Cases (${sampleCases.length})</h4>
      <div class="rn-q-options-list" style="margin-bottom: 14px;">${renderCasesHtml(sampleCases, "Sample")}</div>
      <h4 style="font-size: 0.95rem; margin-bottom: 6px;">Hidden Test Cases (${hiddenCases.length}) — Stored in <code>codingQuestionKeys</code></h4>
      <div class="rn-q-options-list">${renderCasesHtml(hiddenCases, "Hidden")}</div>
      ${keyDoc?.sampleSolution ? `<div class="rn-detail-box" style="margin-top: 12px;"><span>Sample Solution / Reference Code</span><pre style="white-space: pre-wrap; font-family: Consolas, monospace; margin-top:6px;">${escapeHtml(keyDoc.sampleSolution)}</pre></div>` : ""}
      ${keyDoc?.solutionExplanation ? `<div class="rn-detail-box" style="margin-top: 10px;"><span>Solution Explanation</span><strong style="white-space: pre-wrap;">${escapeHtml(keyDoc.solutionExplanation)}</strong></div>` : ""}
    `;
  }

  $("questionViewModal")?.classList.remove("rn-hidden");
}

function openQuestionViewModal(questionId) {
  if (state.questionMode === "coding") {
    const cq = state.codingQuestions.find((item) => item.id === questionId);
    if (cq) openCodingQuestionViewModal(cq);
    return;
  }

  const q = state.questions.find((item) => item.id === questionId);
  if (!q) return;
  const keyDoc = state.questionKeysById.get(q.id);
  const levelLabel = ASSESSMENT_LEVELS[q.level]?.label || q.level;

  if ($("questionViewTitle")) $("questionViewTitle").textContent = `Question #${q.questionNumber} (${levelLabel})`;
  if ($("questionViewSubtitle")) $("questionViewSubtitle").textContent = `${q.courseTitle} · ID: ${q.id}`;

  const optionsHtml = q.options
    .map((opt, idx) => {
      const isCorrect = keyDoc && keyDoc.correctIndex === idx;
      return `
        <div class="rn-q-option-item ${isCorrect ? "is-correct" : ""}">
          <span><strong>${OPTION_LETTERS[idx]}.</strong> ${escapeHtml(opt)}</span>
          ${isCorrect ? '<span class="rn-badge rn-badge-active">Correct Answer</span>' : ""}
        </div>
      `;
    })
    .join("");

  if ($("questionViewBody")) {
    $("questionViewBody").innerHTML = `
      <div class="rn-detail-grid" style="margin-bottom: 16px;">
        <div class="rn-detail-box"><span>Course</span><strong>${escapeHtml(q.courseTitle)}</strong></div>
        <div class="rn-detail-box"><span>Level</span><strong>${escapeHtml(levelLabel)}</strong></div>
        <div class="rn-detail-box"><span>Marks</span><strong>${escapeHtml(q.marks)}</strong></div>
        <div class="rn-detail-box"><span>Status</span><strong>${q.isActive ? "Active" : "Inactive"}</strong></div>
        <div class="rn-detail-box"><span>Correct Option</span><strong>${keyDoc && keyDoc.correctIndex >= 0 && keyDoc.correctIndex <= 3 ? OPTION_LETTERS[keyDoc.correctIndex] : "Key missing"}</strong></div>
        <div class="rn-detail-box"><span>Updated At</span><strong>${escapeHtml(formatDateTime(q.updatedAt || q.createdAt))}</strong></div>
      </div>
      <div class="rn-detail-box" style="margin-bottom: 14px;">
        <span>Question Text</span>
        <strong style="white-space: pre-wrap;">${escapeHtml(q.questionText)}</strong>
      </div>
      <h4 style="font-size: 0.95rem; margin-bottom: 6px;">Options &amp; Answer Key</h4>
      <div class="rn-q-options-list">${optionsHtml}</div>
      ${keyDoc?.explanation ? `<div class="rn-detail-box" style="margin-top: 14px;"><span>Explanation (from <code>questionKeys</code>)</span><strong style="white-space: pre-wrap;">${escapeHtml(keyDoc.explanation)}</strong></div>` : ""}
    `;
  }

  $("questionViewModal")?.classList.remove("rn-hidden");
}

function closeQuestionViewModal() {
  $("questionViewModal")?.classList.add("rn-hidden");
}

function createTestCaseRowElement(kind, tc = {}) {
  const row = document.createElement("div");
  row.className = "rn-tc-row";
  row.dataset.tcKind = kind;
  const isSample = kind === "sample";

  row.innerHTML = `
    <div class="rn-tc-row-grid">
      <div class="rn-field" style="margin-bottom:0;">
        <label>${isSample ? "Sample" : "Hidden"} Input (stdin)</label>
        <textarea data-tc-field="input" rows="2" placeholder="Input lines (optional)">${escapeHtml(tc.input ?? "")}</textarea>
      </div>
      <div class="rn-field" style="margin-bottom:0;">
        <label>Expected Output (stdout) *</label>
        <textarea data-tc-field="expectedOutput" rows="2" placeholder="Expected stdout">${escapeHtml(tc.expectedOutput ?? "")}</textarea>
      </div>
      <div class="rn-field" style="margin-bottom:0;">
        <label>Weight</label>
        <input type="number" data-tc-field="weight" min="1" step="1" value="${escapeHtml(tc.weight ?? 1)}" />
      </div>
      <div class="rn-tc-remove-wrap">
        <button type="button" class="rn-btn rn-btn-danger rn-btn-sm" data-tc-remove="true">Remove</button>
      </div>
    </div>
    ${
      isSample
        ? `<div class="rn-field" style="margin-top:6px; margin-bottom:0;">
             <label>Explanation (Optional)</label>
             <input type="text" data-tc-field="explanation" value="${escapeHtml(tc.explanation ?? "")}" placeholder="Brief explanation for student" />
           </div>`
        : ""
    }
  `;

  row.querySelector("[data-tc-remove]")?.addEventListener("click", () => {
    row.remove();
  });
  return row;
}

function addTestCaseRow(kind, tc = {}) {
  const container = kind === "sample" ? $("cqSampleCasesList") : $("cqHiddenCasesList");
  if (!container) return;
  container.appendChild(createTestCaseRowElement(kind, tc));
}

function readTestCaseRows(kind) {
  const container = kind === "sample" ? $("cqSampleCasesList") : $("cqHiddenCasesList");
  if (!container) return [];
  const rows = Array.from(container.querySelectorAll(".rn-tc-row"));
  return rows.map((row) => {
    const input = String(row.querySelector('[data-tc-field="input"]')?.value ?? "");
    const expectedOutput = String(row.querySelector('[data-tc-field="expectedOutput"]')?.value ?? "");
    const rawWeight = Number(row.querySelector('[data-tc-field="weight"]')?.value || 1);
    const weight = Number.isFinite(rawWeight) && rawWeight > 0 ? Math.round(rawWeight) : 1;
    const tc = { input, expectedOutput, weight };
    if (kind === "sample") {
      const explanation = String(row.querySelector('[data-tc-field="explanation"]')?.value ?? "").trim();
      if (explanation) tc.explanation = explanation;
    }
    return tc;
  });
}

function renderAllowedCompilersChecklist(selectedIds = []) {
  const box = $("cqAllowedCompilersChecklist");
  if (!box) return;
  const selectedSet = new Set((selectedIds || []).map((id) => String(id).trim()).filter(Boolean));
  if (!state.availableCompilers.length) {
    box.innerHTML =
      '<small style="color: var(--rn-muted);">Dynamic compiler list unavailable locally — leave blank to allow all configured OnlineCompiler languages, or enter IDs below.</small>';
    return;
  }
  box.innerHTML = state.availableCompilers
    .map((c) => {
      const cid = String(c.id || c.compiler || "").trim();
      const label = c.name || cid;
      const checked = selectedSet.has(cid) ? "checked" : "";
      return `
        <label style="display:inline-flex; align-items:center; gap:6px; margin-right:12px; margin-bottom:6px; font-weight:500;">
          <input type="checkbox" data-compiler-checkbox="true" value="${escapeHtml(cid)}" ${checked} />
          <span>${escapeHtml(label)}</span>
        </label>
      `;
    })
    .join("");
}

function updateSuggestedCodingNumberIfAdding() {
  if ($("cqEditId")?.value) return;
  const courseId = $("cqCourse")?.value || "";
  const level = $("cqLevel")?.value || "basic";
  if ($("cqNumber") && courseId) {
    $("cqNumber").value = String(getNextCodingQuestionNumber(courseId, level));
  }
}

function openCodingEditorModal(questionId = null) {
  const isEdit = Boolean(questionId);
  const existing = isEdit ? state.codingQuestions.find((q) => q.id === questionId) : null;
  const existingKey = existing ? state.codingQuestionKeysById.get(existing.id) : null;
  const selectedCourse = state.selectedQuestionCourseId
    ? COURSE_BY_ID.get(state.selectedQuestionCourseId) || null
    : null;

  showError($("codingEditorError"), "");
  if ($("cqEditId")) $("cqEditId").value = existing ? existing.id : "";
  if ($("codingEditorTitle")) {
    $("codingEditorTitle").textContent = existing
      ? `Edit Coding Question #${existing.questionNumber}`
      : selectedCourse
        ? `Add Coding Question — ${selectedCourse.title}`
        : "Add Coding Question";
  }

  const defaultCourseId = existing?.courseId || selectedCourse?.courseId || APPROVED_COURSES[0].courseId;
  const defaultLevel = existing?.level || "basic";

  if ($("cqCourse")) {
    $("cqCourse").value = defaultCourseId;
    $("cqCourse").disabled = !existing && Boolean(selectedCourse);
  }
  if ($("cqLevel")) $("cqLevel").value = defaultLevel;
  if ($("cqNumber")) {
    $("cqNumber").value = existing
      ? String(existing.questionNumber)
      : String(getNextCodingQuestionNumber(defaultCourseId, defaultLevel));
  }
  if ($("cqMarks")) $("cqMarks").value = existing ? String(existing.marks) : "10";
  if ($("cqCpuLimit")) $("cqCpuLimit").value = existing ? String(existing.cpuLimit || 5) : "5";
  if ($("cqMemoryLimit")) $("cqMemoryLimit").value = existing ? String(existing.memoryLimit || 256) : "256";
  if ($("cqTitle")) $("cqTitle").value = existing?.title || "";
  if ($("cqStatus")) $("cqStatus").value = existing ? (existing.isActive ? "true" : "false") : "true";
  if ($("cqDescription")) $("cqDescription").value = existing?.description || "";
  if ($("cqInputFormat")) $("cqInputFormat").value = existing?.inputFormat || "";
  if ($("cqOutputFormat")) $("cqOutputFormat").value = existing?.outputFormat || "";
  if ($("cqConstraints")) $("cqConstraints").value = existing?.constraints || "";

  const allowed = existing?.allowedCompilers || existingKey?.allowedCompilers || [];
  renderAllowedCompilersChecklist(allowed);
  const knownIds = new Set(state.availableCompilers.map((c) => String(c.id || c.compiler || "").trim()));
  const extraAllowed = allowed.filter((id) => !knownIds.has(id));
  if ($("cqAllowedCompilers")) $("cqAllowedCompilers").value = extraAllowed.join(", ");

  if ($("cqSampleCasesList")) $("cqSampleCasesList").innerHTML = "";
  const sampleList = existing?.sampleCases?.length ? existing.sampleCases : [{ input: "", expectedOutput: "", weight: 1, explanation: "" }];
  sampleList.forEach((tc) => addTestCaseRow("sample", tc));

  if ($("cqHiddenCasesList")) $("cqHiddenCasesList").innerHTML = "";
  const hiddenList = existingKey?.hiddenCases?.length ? existingKey.hiddenCases : [{ input: "", expectedOutput: "", weight: 2 }];
  hiddenList.forEach((tc) => addTestCaseRow("hidden", tc));
  if ($("cqSampleSolution")) $("cqSampleSolution").value = existingKey?.sampleSolution || "";
  if ($("cqSolutionExplanation")) $("cqSolutionExplanation").value = existingKey?.solutionExplanation || "";

  $("codingEditorModal")?.classList.remove("rn-hidden");
}

function closeCodingEditorModal() {
  $("codingEditorModal")?.classList.add("rn-hidden");
  showError($("codingEditorError"), "");
}

function parseCodingActiveFlag(rawValue) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === "") {
    return { valid: true, value: true };
  }
  if (typeof rawValue === "boolean") {
    return { valid: true, value: rawValue };
  }
  const normalized = String(rawValue).trim().toLowerCase();
  if (["true", "1", "yes", "active"].includes(normalized)) {
    return { valid: true, value: true };
  }
  if (["false", "0", "no", "inactive"].includes(normalized)) {
    return { valid: true, value: false };
  }
  return { valid: false, value: true };
}

function resolveCodingCourse(rawCourse) {
  const token = String(rawCourse || "").trim();
  if (!token) return null;
  if (COURSE_BY_ID.has(token)) return COURSE_BY_ID.get(token);
  const lower = token.toLowerCase();
  for (const course of APPROVED_COURSES) {
    if (course.courseId.toLowerCase() === lower) return course;
  }
  if (COURSE_BY_TITLE_LOWER.has(lower)) return COURSE_BY_TITLE_LOWER.get(lower);
  return null;
}

function normalizeCodingCompilerList(rawCompilers) {
  if (rawCompilers === undefined || rawCompilers === null || rawCompilers === "") {
    return { valid: true, list: [] };
  }
  let items;
  if (Array.isArray(rawCompilers)) {
    items = rawCompilers;
  } else if (typeof rawCompilers === "string") {
    const trimmed = rawCompilers.trim();
    if (!trimmed) return { valid: true, list: [] };
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (!Array.isArray(parsed)) {
          return { valid: false, error: "allowedCompilers JSON must be an array." };
        }
        items = parsed;
      } catch (_err) {
        return { valid: false, error: "allowedCompilers contains invalid JSON." };
      }
    } else {
      items = trimmed.split(/[;,|]+/);
    }
  } else {
    return { valid: false, error: "allowedCompilers must be an array or comma-separated compiler IDs." };
  }

  const seen = new Set();
  const list = [];
  for (const item of items) {
    const id = String(item ?? "").trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    list.push(id);
  }
  return { valid: true, list };
}

function normalizeCodingTestCases(rawCases, kindLabel = "test") {
  let list = rawCases;
  if (typeof rawCases === "string") {
    const trimmed = rawCases.trim();
    if (!trimmed) {
      list = [];
    } else {
      try {
        list = JSON.parse(trimmed);
      } catch (_err) {
        return { valid: false, error: `${kindLabel} cases contain invalid JSON.` };
      }
    }
  }

  if (list === undefined || list === null) {
    list = [];
  }
  if (!Array.isArray(list)) {
    return { valid: false, error: `${kindLabel} cases must be an array.` };
  }

  const normalized = [];
  for (let i = 0; i < list.length; i += 1) {
    const tc = list[i];
    if (!tc || typeof tc !== "object" || Array.isArray(tc)) {
      return { valid: false, error: `${kindLabel} case #${i + 1} must be an object.` };
    }
    const input = tc.input !== undefined ? String(tc.input) : (tc.stdin !== undefined ? String(tc.stdin) : "");
    const expectedRaw = tc.expectedOutput !== undefined
      ? tc.expectedOutput
      : (tc.expected_output !== undefined ? tc.expected_output : (tc.output !== undefined ? tc.output : ""));
    const expectedOutput = String(expectedRaw ?? "");
    if (!expectedOutput.trim()) {
      return { valid: false, error: `${kindLabel} case #${i + 1} is missing expectedOutput.` };
    }

    const rawWeight = tc.weight !== undefined && tc.weight !== null && String(tc.weight).trim() !== ""
      ? Number(tc.weight)
      : 1;
    if (!Number.isFinite(rawWeight) || rawWeight <= 0) {
      return { valid: false, error: `${kindLabel} case #${i + 1} weight must be a number greater than 0.` };
    }

    const item = {
      input,
      expectedOutput,
      weight: rawWeight
    };
    const explanation = tc.explanation !== undefined ? String(tc.explanation).trim() : "";
    if (explanation) item.explanation = explanation;
    normalized.push(item);
  }

  return { valid: true, cases: normalized };
}

function hasDuplicateCodingQuestionNumber(courseId, level, questionNumber, excludeQuestionId = null) {
  return state.codingQuestions.find(
    (q) => q.id !== excludeQuestionId && q.courseId === courseId && q.level === level && q.questionNumber === questionNumber
  ) || null;
}

function validateCodingQuestionFields(
  raw,
  { excludeQuestionId = null, extraReservedKeys = null, expectedCourseId = null } = {}
) {
  const errors = [];
  const rawCourseVal = raw.courseId || raw.course || raw.courseTitle || "";
  const course = resolveCodingCourse(rawCourseVal);
  if (!course) {
    errors.push(`Unrecognized or unapproved course "${String(rawCourseVal || "").trim() || "(empty)"}".`);
  } else if (expectedCourseId && course.courseId !== expectedCourseId) {
    const scopedCourse = COURSE_BY_ID.get(expectedCourseId);
    errors.push(`Course "${course.title}" does not match current scoped course "${scopedCourse?.title || expectedCourseId}".`);
  }

  const level = String(raw.level || "").trim().toLowerCase();
  if (!ASSESSMENT_LEVELS[level]) {
    errors.push(`Invalid level "${String(raw.level || "").trim() || "(empty)"}". Use basic, intermediate, or advanced.`);
  }

  const qNumRaw = raw.questionNumber;
  const questionNumber = qNumRaw === "" || qNumRaw === null || qNumRaw === undefined ? NaN : Number(qNumRaw);
  if (!Number.isInteger(questionNumber) || questionNumber < 1) {
    errors.push("Question number must be a positive integer.");
  }

  const marksRaw = raw.marks;
  const marks = marksRaw === "" || marksRaw === null || marksRaw === undefined ? NaN : Number(marksRaw);
  if (!Number.isFinite(marks) || marks <= 0) {
    errors.push("Marks must be greater than 0.");
  }

  const cpuRaw = raw.cpuLimit ?? raw.cpuTimeLimitSec ?? raw.cpuTime;
  let cpuLimit = 5;
  if (cpuRaw !== undefined && cpuRaw !== null && String(cpuRaw).trim() !== "") {
    const parsedCpu = Number(cpuRaw);
    if (!Number.isFinite(parsedCpu) || parsedCpu <= 0) {
      errors.push("CPU time limit (seconds) must be greater than 0.");
    } else {
      cpuLimit = parsedCpu;
    }
  }

  let memoryLimit = 256;
  const memRaw = raw.memoryLimit ?? raw.memoryLimitMb ?? raw.memory;
  const memKbRaw = raw.memoryLimitKb;
  if (memRaw !== undefined && memRaw !== null && String(memRaw).trim() !== "") {
    const parsedMem = Number(memRaw);
    if (!Number.isFinite(parsedMem) || parsedMem <= 0) {
      errors.push("Memory limit (MB) must be greater than 0.");
    } else {
      memoryLimit = parsedMem;
    }
  } else if (memKbRaw !== undefined && memKbRaw !== null && String(memKbRaw).trim() !== "") {
    const parsedMemKb = Number(memKbRaw);
    if (!Number.isFinite(parsedMemKb) || parsedMemKb <= 0) {
      errors.push("Memory limit (KB) must be greater than 0.");
    } else {
      memoryLimit = Math.max(1, Math.round(parsedMemKb / 1024));
    }
  }

  const title = String(raw.title || "").trim();
  const description = String(raw.description ?? raw.problemStatement ?? "").trim();
  if (!title || !description) {
    errors.push("Problem title and problem statement are required.");
  }

  const inputFormat = String(raw.inputFormat ?? "").trim();
  const outputFormat = String(raw.outputFormat ?? "").trim();
  const constraints = String(raw.constraints ?? "").trim();

  const activeFlag = parseCodingActiveFlag(raw.isActive ?? raw.status);
  if (!activeFlag.valid) {
    errors.push(`Invalid isActive value "${String(raw.isActive ?? raw.status)}". Use true/false.`);
  }

  const compilerResult = normalizeCodingCompilerList(raw.allowedCompilers);
  if (!compilerResult.valid) {
    errors.push(compilerResult.error);
  }

  const sampleResult = normalizeCodingTestCases(raw.sampleCases, "Sample");
  if (!sampleResult.valid) {
    errors.push(sampleResult.error);
  } else if (sampleResult.cases.length < 1) {
    errors.push("Add at least 1 sample test case with an expected output.");
  }

  const hiddenResult = normalizeCodingTestCases(raw.hiddenCases, "Hidden");
  if (!hiddenResult.valid) {
    errors.push(hiddenResult.error);
  } else if (hiddenResult.cases.length < 1) {
    errors.push("Add at least 1 hidden test case with an expected output.");
  }

  if (sampleResult.valid && hiddenResult.valid) {
    if (sampleResult.cases.length + hiddenResult.cases.length > MAX_ONLINE_COMPILER_TESTS) {
      errors.push(
        `Total sample + hidden test cases cannot exceed ${MAX_ONLINE_COMPILER_TESTS} (OnlineCompiler.io Free Plan limit).`
      );
    }
  }

  if (course && ASSESSMENT_LEVELS[level] && Number.isInteger(questionNumber) && questionNumber >= 1) {
    const dup = hasDuplicateCodingQuestionNumber(course.courseId, level, questionNumber, excludeQuestionId);
    if (dup) {
      errors.push(`Coding Question #${questionNumber} already exists for ${course.title} (${level}).`);
    } else if (extraReservedKeys) {
      const batchKey = `${course.courseId}::${level}::${questionNumber}`;
      if (extraReservedKeys.has(batchKey)) {
        errors.push(`Duplicate Question #${questionNumber} for ${course.title} (${level}) within uploaded file.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: errors.length === 0
      ? {
          courseId: course.courseId,
          courseTitle: course.title,
          level,
          questionNumber,
          title,
          description,
          inputFormat,
          outputFormat,
          constraints,
          sampleCases: sampleResult.cases,
          hiddenCases: hiddenResult.cases,
          allowedCompilers: compilerResult.list,
          marks,
          cpuLimit,
          memoryLimit,
          isActive: activeFlag.value,
          sampleSolution: String(raw.sampleSolution ?? raw.referenceSolution ?? "").trim(),
          solutionExplanation: String(raw.solutionExplanation ?? raw.explanation ?? "").trim()
        }
      : null
  };
}

function buildCodingQuestionPayloads(validData, { isNew = false } = {}) {
  const questionPayload = {
    courseId: validData.courseId,
    courseTitle: validData.courseTitle,
    level: validData.level,
    questionNumber: validData.questionNumber,
    title: validData.title,
    description: validData.description,
    inputFormat: validData.inputFormat,
    outputFormat: validData.outputFormat,
    constraints: validData.constraints,
    sampleCases: validData.sampleCases,
    hiddenCaseCount: validData.hiddenCases.length,
    allowedCompilers: validData.allowedCompilers,
    marks: validData.marks,
    cpuLimit: validData.cpuLimit,
    memoryLimit: validData.memoryLimit,
    isActive: validData.isActive,
    updatedAt: serverTimestamp()
  };
  if (isNew) {
    questionPayload.createdAt = serverTimestamp();
  }

  const keyPayload = {
    hiddenCases: validData.hiddenCases,
    marks: validData.marks,
    cpuLimit: validData.cpuLimit,
    memoryLimit: validData.memoryLimit,
    allowedCompilers: validData.allowedCompilers,
    sampleSolution: validData.sampleSolution || "",
    solutionExplanation: validData.solutionExplanation || "",
    updatedAt: serverTimestamp()
  };
  if (isNew) {
    keyPayload.createdAt = serverTimestamp();
  }

  return { questionPayload, keyPayload };
}

async function handleCodingEditorSubmit(e) {
  e.preventDefault();
  if (state.isSavingCodingQuestion) return;
  showError($("codingEditorError"), "");

  const editId = ($("cqEditId")?.value || "").trim();
  const courseId = (!editId && state.selectedQuestionCourseId) ? state.selectedQuestionCourseId : ($("cqCourse")?.value || "").trim();
  const checkedCompilers = Array.from(
    document.querySelectorAll('#cqAllowedCompilersChecklist [data-compiler-checkbox="true"]:checked')
  ).map((el) => String(el.value || "").trim());
  const typedCompilers = ($("cqAllowedCompilers")?.value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const validation = validateCodingQuestionFields(
    {
      courseId,
      level: $("cqLevel")?.value,
      questionNumber: $("cqNumber")?.value,
      marks: $("cqMarks")?.value,
      cpuLimit: $("cqCpuLimit")?.value || 5,
      memoryLimit: $("cqMemoryLimit")?.value || 256,
      title: $("cqTitle")?.value,
      isActive: $("cqStatus")?.value || "true",
      description: $("cqDescription")?.value,
      inputFormat: $("cqInputFormat")?.value,
      outputFormat: $("cqOutputFormat")?.value,
      constraints: $("cqConstraints")?.value,
      sampleCases: readTestCaseRows("sample"),
      hiddenCases: readTestCaseRows("hidden"),
      allowedCompilers: [...checkedCompilers, ...typedCompilers],
      sampleSolution: $("cqSampleSolution")?.value || "",
      solutionExplanation: $("cqSolutionExplanation")?.value || ""
    },
    { excludeQuestionId: editId || null }
  );

  if (!validation.valid) {
    return showError($("codingEditorError"), validation.errors[0]);
  }

  const validData = validation.data;
  const saveBtn = $("saveCodingQuestionBtn");
  state.isSavingCodingQuestion = true;
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";
  }

  try {
    await requireAdminUser();

    const docRef = editId
      ? doc(db, COLLECTIONS.codingQuestions, editId)
      : doc(collection(db, COLLECTIONS.codingQuestions));
    const keyRef = doc(db, CODING_KEYS_COLLECTION, docRef.id);
    const { questionPayload, keyPayload } = buildCodingQuestionPayloads(validData, { isNew: !editId });

    const batch = writeBatch(db);
    batch.set(docRef, questionPayload, { merge: true });
    batch.set(keyRef, keyPayload, { merge: true });
    await batch.commit();

    closeCodingEditorModal();
    await loadQuestionsData();
    showInfo(
      $("dashboardInfoBanner"),
      editId
        ? `Coding Question #${validData.questionNumber} (${validData.courseTitle}) updated.`
        : `Coding Question #${validData.questionNumber} (${validData.courseTitle}) added cleanly.`
    );
  } catch (err) {
    showError($("codingEditorError"), err?.message || "Failed to save coding question.");
  } finally {
    state.isSavingCodingQuestion = false;
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save Coding Question";
    }
  }
}

async function toggleQuestionStatus(questionId, forcedNextState = null, explicitType = null) {
  const mode = explicitType || state.questionMode;
  if (mode === "coding") {
    const cq = state.codingQuestions.find((item) => item.id === questionId);
    if (!cq) return;
    const nextActive = forcedNextState !== null ? Boolean(forcedNextState) : !cq.isActive;
    try {
      await requireAdminUser();
      await updateDoc(doc(db, COLLECTIONS.codingQuestions, questionId), {
        isActive: nextActive,
        updatedAt: serverTimestamp()
      });
      await loadQuestionsData();
      showInfo(
        $("dashboardInfoBanner"),
        `Coding Question #${cq.questionNumber} (${cq.courseTitle}) is now ${nextActive ? "Active" : "Inactive"}.`
      );
    } catch (err) {
      showError($("dashboardErrorBanner"), err?.message || "Failed to update coding question status.");
    }
    return;
  }

  const q = state.questions.find((item) => item.id === questionId);
  if (!q) return;
  const nextActive = forcedNextState !== null ? Boolean(forcedNextState) : !q.isActive;

  try {
    await requireAdminUser();
    await updateDoc(doc(db, COLLECTIONS.questions, questionId), {
      isActive: nextActive,
      updatedAt: serverTimestamp()
    });
    await loadQuestionsData();
    showInfo(
      $("dashboardInfoBanner"),
      `Question #${q.questionNumber} (${q.courseTitle}) is now ${nextActive ? "Active" : "Inactive"}.`
    );
  } catch (err) {
    showError($("dashboardErrorBanner"), err?.message || "Failed to update question status.");
  }
}

function openQuestionDeleteModal(questionId) {
  const isCoding = state.questionMode === "coding";
  const q = isCoding
    ? state.codingQuestions.find((item) => item.id === questionId)
    : state.questions.find((item) => item.id === questionId);
  if (!q) return;

  state.pendingDeleteQuestionId = questionId;
  state.pendingDeleteType = isCoding ? "coding" : "mcq";
  showError($("questionDeleteError"), "");

  const historicalRefs = state.attempts.filter((a) =>
    isCoding
      ? Array.isArray(a.codingQuestionIds) && a.codingQuestionIds.includes(questionId)
      : Array.isArray(a.questionIds) && a.questionIds.includes(questionId)
  ).length;

  const warnEl = $("questionDeleteHistoryWarn");
  const deactBtn = $("deactivateInsteadBtn");
  if (historicalRefs > 0) {
    showWarning(
      warnEl,
      `This question is referenced by ${historicalRefs} historical assessment attempt(s). Deactivating is strongly recommended instead of permanent deletion.`
    );
    deactBtn?.classList.remove("rn-hidden");
  } else {
    showWarning(warnEl, "");
    deactBtn?.classList.add("rn-hidden");
  }

  if ($("questionDeleteSummary")) {
    $("questionDeleteSummary").textContent = isCoding
      ? `Are you sure you want to delete Coding Question #${q.questionNumber}: "${q.title}" (${q.courseTitle} · ${ASSESSMENT_LEVELS[q.level]?.label || q.level})?`
      : `Are you sure you want to delete Question #${q.questionNumber} (${q.courseTitle} · ${ASSESSMENT_LEVELS[q.level]?.label || q.level})?`;
  }

  $("questionDeleteModal")?.classList.remove("rn-hidden");
}

function closeQuestionDeleteModal() {
  $("questionDeleteModal")?.classList.add("rn-hidden");
  state.pendingDeleteQuestionId = null;
  state.pendingDeleteType = "mcq";
  showError($("questionDeleteError"), "");
}

async function confirmQuestionDeletion() {
  const questionId = state.pendingDeleteQuestionId;
  const deleteType = state.pendingDeleteType || "mcq";
  if (!questionId) return;

  const btn = $("confirmQuestionDeleteBtn");
  showError($("questionDeleteError"), "");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Deleting...";
  }

  try {
    await requireAdminUser();
    const batch = writeBatch(db);
    if (deleteType === "coding") {
      batch.delete(doc(db, COLLECTIONS.codingQuestions, questionId));
      batch.delete(doc(db, CODING_KEYS_COLLECTION, questionId));
    } else {
      batch.delete(doc(db, COLLECTIONS.questions, questionId));
      batch.delete(doc(db, QUESTION_KEYS_COLLECTION, questionId));
    }
    await batch.commit();

    closeQuestionDeleteModal();
    await loadQuestionsData();
    showInfo(
      $("dashboardInfoBanner"),
      deleteType === "coding"
        ? "Coding question and hidden test cases deleted permanently."
        : "Question and corresponding answer key deleted permanently."
    );
  } catch (err) {
    showError(
      $("questionDeleteError"),
      err?.code === "permission-denied"
        ? "Permission denied: Published Firestore rules block deletion on questions because the write rule inspects request.resource.data. Use Deactivate instead until rules are updated."
        : err?.message || "Failed to delete question."
    );
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-trash" aria-hidden="true"></i> Delete Permanently';
    }
  }
}

function downloadQuestionTemplate() {
  const headers = [
    "courseId",
    "level",
    "questionNumber",
    "questionText",
    "optionA",
    "optionB",
    "optionC",
    "optionD",
    "correctOption",
    "marks",
    "isActive"
  ];

  if (typeof window.XLSX !== "undefined" && window.XLSX?.utils) {
    const wb = window.XLSX.utils.book_new();
    const wsQuestions = window.XLSX.utils.aoa_to_sheet([headers]);
    const wsCourses = window.XLSX.utils.json_to_sheet(
      APPROVED_COURSES.map((c) => ({
        courseId: c.courseId,
        courseTitle: c.title,
        acceptedLevels: "basic | intermediate | advanced",
        acceptedCorrectOptions: "A | B | C | D"
      }))
    );
    window.XLSX.utils.book_append_sheet(wb, wsQuestions, "Questions");
    window.XLSX.utils.book_append_sheet(wb, wsCourses, "Approved Courses");
    window.XLSX.writeFile(wb, "rohil-nextgen-questions-template.xlsx");
    return;
  }

  const csvContent = `${headers.join(",")}\r\n`;
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "rohil-nextgen-questions-template.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function resetBulkUploadModal() {
  state.bulkPreview = null;
  if ($("bulkUploadFileInput")) $("bulkUploadFileInput").value = "";
  if ($("bulkConfirmCheckbox")) $("bulkConfirmCheckbox").checked = false;
  showError($("bulkUploadError"), "");
  showInfo($("bulkUploadSuccess"), "");
  const selectedCourse = state.selectedQuestionCourseId ? COURSE_BY_ID.get(state.selectedQuestionCourseId) : null;
  showInfo(
    $("bulkUploadScopeNotice"),
    selectedCourse
      ? `Course-Locked Bulk Upload: Only rows belonging to "${selectedCourse.title}" (${selectedCourse.courseId}) are accepted. Rows from other courses will be flagged as errors and excluded.`
      : ""
  );
  $("bulkSummaryStrip")?.classList.add("rn-hidden");
  $("bulkErrorsSection")?.classList.add("rn-hidden");
  $("bulkPreviewSection")?.classList.add("rn-hidden");
  $("bulkConfirmBox")?.classList.add("rn-hidden");
  $("bulkProgressWrap")?.classList.add("rn-hidden");
  if ($("confirmBulkUploadBtn")) $("confirmBulkUploadBtn").disabled = true;
}

function openBulkUploadModal() {
  resetBulkUploadModal();
  $("bulkUploadModal")?.classList.remove("rn-hidden");
}

function closeBulkUploadModal() {
  if (state.isBulkUploading) return;
  $("bulkUploadModal")?.classList.add("rn-hidden");
}

async function handleBulkFileSelected(file) {
  showError($("bulkUploadError"), "");
  showInfo($("bulkUploadSuccess"), "");
  $("bulkSummaryStrip")?.classList.add("rn-hidden");
  $("bulkErrorsSection")?.classList.add("rn-hidden");
  $("bulkPreviewSection")?.classList.add("rn-hidden");
  $("bulkConfirmBox")?.classList.add("rn-hidden");
  if ($("bulkConfirmCheckbox")) $("bulkConfirmCheckbox").checked = false;
  if ($("confirmBulkUploadBtn")) $("confirmBulkUploadBtn").disabled = true;
  state.bulkPreview = null;

  if (!file) return;
  if (typeof window.XLSX === "undefined" || !window.XLSX?.read) {
    showError($("bulkUploadError"), "SheetJS library is unavailable. Please check network connection and reload.");
    return;
  }

  try {
    const buffer = await file.arrayBuffer();
    const workbook = window.XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      showError($("bulkUploadError"), "The selected file has no readable worksheet.");
      return;
    }

    const rawRows = window.XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], { defval: "" });
    const nonEmptyRows = rawRows
      .map((row, idx) => ({ row, rowNum: idx + 2 }))
      .filter(({ row }) => Object.values(row).some((val) => String(val ?? "").trim() !== ""));

    if (!nonEmptyRows.length) {
      showError($("bulkUploadError"), "No data rows were found beneath the header row.");
      return;
    }

    const validRows = [];
    const invalidRows = [];
    const extraUsedMap = new Map();

    nonEmptyRows.forEach(({ row, rowNum }) => {
      const normalized = {};
      Object.keys(row).forEach((k) => {
        normalized[String(k).trim().toLowerCase()] = row[k];
      });

      const res = validateQuestionFields(
        {
          course: normalized.courseid ?? normalized.course ?? normalized.coursetitle ?? "",
          level: normalized.level ?? "",
          questionNumber: normalized.questionnumber ?? "",
          questionText: normalized.questiontext ?? normalized.question ?? "",
          optionA: normalized.optiona ?? "",
          optionB: normalized.optionb ?? "",
          optionC: normalized.optionc ?? "",
          optionD: normalized.optiond ?? "",
          correctOption: normalized.correctoption ?? normalized.correctanswer ?? "",
          explanation: normalized.explanation ?? "",
          marks: normalized.marks ?? "",
          isActive: normalized.isactive ?? normalized.status ?? "true"
        },
        {
          allowBlankQuestionNumber: true,
          extraUsedMap,
          expectedCourseId: state.selectedQuestionCourseId || null
        }
      );

      if (res.valid) {
        validRows.push({ rowNum, ...res.data });
      } else {
        invalidRows.push({ rowNum, errors: res.errors });
      }
    });

    state.bulkPreview = {
      totalRows: nonEmptyRows.length,
      validRows,
      invalidRows
    };

    if ($("bulkTotalCount")) $("bulkTotalCount").textContent = String(nonEmptyRows.length);
    if ($("bulkValidCount")) $("bulkValidCount").textContent = String(validRows.length);
    if ($("bulkInvalidCount")) $("bulkInvalidCount").textContent = String(invalidRows.length);
    $("bulkSummaryStrip")?.classList.remove("rn-hidden");

    if (invalidRows.length && $("bulkErrorsWrap")) {
      $("bulkErrorsSection")?.classList.remove("rn-hidden");
      $("bulkErrorsWrap").innerHTML = `
        <table class="rn-table">
          <thead>
            <tr>
              <th>Row #</th>
              <th>Error Description</th>
            </tr>
          </thead>
          <tbody>
            ${invalidRows
          .map(
            (errRow) => `
                  <tr>
                    <td><strong>Row ${errRow.rowNum}</strong></td>
                    <td style="color: #991B1B;">${escapeHtml(errRow.errors.join(" "))}</td>
                  </tr>
                `
          )
          .join("")}
          </tbody>
        </table>
      `;
    }

    if (validRows.length && $("bulkPreviewWrap")) {
      $("bulkPreviewSection")?.classList.remove("rn-hidden");
      $("bulkConfirmBox")?.classList.remove("rn-hidden");
      if ($("bulkConfirmLabel")) {
        $("bulkConfirmLabel").textContent = invalidRows.length
          ? `Confirm uploading ${validRows.length} valid question(s). The ${invalidRows.length} invalid row(s) will NOT be uploaded.`
          : `Confirm uploading all ${validRows.length} valid question(s) to Cloud Firestore.`;
      }
      $("bulkPreviewWrap").innerHTML = `
        <table class="rn-table">
          <thead>
            <tr>
              <th>Row #</th>
              <th>Q#</th>
              <th>Course</th>
              <th>Level</th>
              <th>Question</th>
              <th>Correct</th>
              <th>Marks</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${validRows
          .map(
            (r) => `
                  <tr>
                    <td>${r.rowNum}</td>
                    <td>#${r.questionNumber}</td>
                    <td>${escapeHtml(r.courseTitle)}</td>
                    <td>${escapeHtml(ASSESSMENT_LEVELS[r.level]?.label || r.level)}</td>
                    <td class="rn-q-preview-cell">${escapeHtml(r.questionText.length > 90 ? `${r.questionText.slice(0, 90)}...` : r.questionText)}</td>
                    <td><strong>${OPTION_LETTERS[r.correctIndex]}</strong></td>
                    <td>${r.marks}</td>
                    <td>${r.isActive ? "Active" : "Inactive"}</td>
                  </tr>
                `
          )
          .join("")}
          </tbody>
        </table>
      `;
    }
  } catch (err) {
    showError($("bulkUploadError"), err?.message || "Unable to read spreadsheet file.");
  }
}

async function executeBulkUpload() {
  if (state.isBulkUploading) return;
  const preview = state.bulkPreview;
  if (!preview || !preview.validRows.length) return;
  if (!$("bulkConfirmCheckbox")?.checked) {
    showError($("bulkUploadError"), "Please check the confirmation box before uploading.");
    return;
  }

  state.isBulkUploading = true;
  const uploadBtn = $("confirmBulkUploadBtn");
  if (uploadBtn) uploadBtn.disabled = true;
  showError($("bulkUploadError"), "");
  showInfo($("bulkUploadSuccess"), "");
  $("bulkProgressWrap")?.classList.remove("rn-hidden");

  const validRows = preview.validRows;
  const total = validRows.length;
  let uploadedCount = 0;
  const failedBatches = [];

  try {
    await requireAdminUser();
    for (let start = 0; start < total; start += MAX_QUESTIONS_PER_BATCH) {
      const chunk = validRows.slice(start, start + MAX_QUESTIONS_PER_BATCH);
      const batch = writeBatch(db);

      chunk.forEach((row) => {
        const qRef = doc(collection(db, COLLECTIONS.questions));
        const kRef = doc(db, QUESTION_KEYS_COLLECTION, qRef.id);
        batch.set(qRef, buildQuestionDocPayload(row, { isNew: true }));
        batch.set(kRef, buildQuestionKeyPayload(qRef.id, row));
      });

      try {
        await batch.commit();
        uploadedCount += chunk.length;
      } catch (batchErr) {
        const rowRange = chunk.map((r) => r.rowNum).join(", ");
        failedBatches.push(`Rows [${rowRange}]: ${batchErr?.message || "Batch failed"}`);
      }

      const processed = Math.min(start + chunk.length, total);
      const pct = Math.round((processed / total) * 100);
      if ($("bulkProgressBar")) $("bulkProgressBar").style.width = `${pct}%`;
      if ($("bulkProgressPct")) $("bulkProgressPct").textContent = `${pct}%`;
      if ($("bulkProgressText")) $("bulkProgressText").textContent = `Processed ${processed} of ${total} valid questions...`;
    }

    await loadQuestionsData();

    if (failedBatches.length) {
      showError(
        $("bulkUploadError"),
        `Uploaded ${uploadedCount} question(s), but ${failedBatches.length} batch(es) failed: ${failedBatches.join(" | ")}`
      );
    } else {
      showInfo(
        $("bulkUploadSuccess"),
        `Successfully uploaded ${uploadedCount} question(s) and their paired answer keys.${preview.invalidRows.length ? ` ${preview.invalidRows.length} invalid row(s) were excluded.` : ""}`
      );
      if ($("bulkConfirmCheckbox")) $("bulkConfirmCheckbox").checked = false;
      state.bulkPreview = null;
    }
  } catch (err) {
    showError($("bulkUploadError"), err?.message || "Bulk upload aborted due to an authentication or network error.");
  } finally {
    state.isBulkUploading = false;
    if (uploadBtn) {
      uploadBtn.disabled = !(state.bulkPreview?.validRows?.length && $("bulkConfirmCheckbox")?.checked);
    }
  }
}

function setCodingImportMessage(el, message, iconClass = "fa-circle-check") {
  if (!el) return;
  if (!message) {
    el.innerHTML = "";
    el.classList.add("rn-hidden");
  } else {
    el.innerHTML = `<i class="fas ${iconClass}" aria-hidden="true"></i><div>${escapeHtml(message)}</div>`;
    el.classList.remove("rn-hidden");
  }
}

function normalizeCodingRowKeys(row) {
  const out = {};
  if (!row || typeof row !== "object") return out;
  Object.entries(row).forEach(([k, v]) => {
    const cleanKey = String(k || "")
      .trim()
      .toLowerCase()
      .replace(/[\s_-]+/g, "");
    if (cleanKey && !(cleanKey in out)) {
      out[cleanKey] = v;
    }
  });
  return out;
}

function pickCodingNormField(normRow, aliases) {
  for (const alias of aliases) {
    if (alias in normRow && normRow[alias] !== undefined && normRow[alias] !== null) {
      return normRow[alias];
    }
  }
  return undefined;
}

function extractIndexedCasesFromNormRow(normRow, prefix) {
  const cases = [];
  for (let idx = 1; idx <= 32; idx += 1) {
    const hasInput = `${prefix}input${idx}` in normRow;
    const hasOut = `${prefix}output${idx}` in normRow || `${prefix}expectedoutput${idx}` in normRow;
    const hasWeight = `${prefix}weight${idx}` in normRow;
    if (!hasInput && !hasOut && !hasWeight) continue;

    const input = normRow[`${prefix}input${idx}`] ?? "";
    const expectedOutput = normRow[`${prefix}expectedoutput${idx}`] ?? normRow[`${prefix}output${idx}`] ?? "";
    const weight = normRow[`${prefix}weight${idx}`];
    if (String(input).trim() === "" && String(expectedOutput).trim() === "" && (weight === undefined || String(weight).trim() === "")) {
      continue;
    }
    const item = { input: String(input), expectedOutput: String(expectedOutput) };
    if (weight !== undefined && weight !== null && String(weight).trim() !== "") {
      item.weight = weight;
    }
    cases.push(item);
  }
  return cases;
}

function buildCodingTemplateWorkbookData() {
  const firstCourse = APPROVED_COURSES[0] || { courseId: "java-full-stack", title: "Java Full Stack" };
  const secondCourse = APPROVED_COURSES[1] || firstCourse;

  const codingQuestionsRows = [
    {
      courseId: firstCourse.courseId,
      level: "basic",
      questionNumber: 1,
      title: "Sum of Two Integers",
      description: "Read two space-separated integers A and B from standard input and print their sum.",
      inputFormat: "A single line containing two space-separated integers A and B.",
      outputFormat: "Print a single integer representing A + B.",
      constraints: "-10^9 <= A, B <= 10^9",
      marks: 10,
      cpuLimit: 5,
      memoryLimit: 256,
      allowedCompilers: "",
      isActive: true
    },
    {
      courseId: secondCourse.courseId,
      level: "intermediate",
      questionNumber: 1,
      title: "Count Vowels in String",
      description: "Given a string S, count and print the total number of English vowels (a, e, i, o, u, case-insensitive).",
      inputFormat: "A single line string S.",
      outputFormat: "Print a single integer denoting the vowel count.",
      constraints: "1 <= |S| <= 10000",
      marks: 10,
      cpuLimit: 5,
      memoryLimit: 256,
      allowedCompilers: "",
      isActive: true
    }
  ];

  const sampleCasesRows = [
    { courseId: firstCourse.courseId, level: "basic", questionNumber: 1, input: "12 30", expectedOutput: "42", weight: 1 },
    { courseId: secondCourse.courseId, level: "intermediate", questionNumber: 1, input: "Rohil NextGen", expectedOutput: "4", weight: 1 }
  ];

  const hiddenCasesRows = [
    { courseId: firstCourse.courseId, level: "basic", questionNumber: 1, input: "-5 5", expectedOutput: "0", weight: 2 },
    { courseId: firstCourse.courseId, level: "basic", questionNumber: 1, input: "1000000000 2000000000", expectedOutput: "3000000000", weight: 4 },
    { courseId: firstCourse.courseId, level: "basic", questionNumber: 1, input: "0 0", expectedOutput: "0", weight: 4 },
    { courseId: secondCourse.courseId, level: "intermediate", questionNumber: 1, input: "AEIOUaeiou", expectedOutput: "10", weight: 3 },
    { courseId: secondCourse.courseId, level: "intermediate", questionNumber: 1, input: "rhythm", expectedOutput: "0", weight: 3 },
    { courseId: secondCourse.courseId, level: "intermediate", questionNumber: 1, input: "Coding Assessment", expectedOutput: "6", weight: 4 }
  ];

  const coursesRefRows = APPROVED_COURSES.map((c) => ({
    courseId: c.courseId,
    courseTitle: c.title,
    validLevels: "basic | intermediate | advanced"
  }));

  const guideRows = [
    { Sheet: "CodingQuestions", Field: "courseId", Required: "Yes", Description: "Approved courseId or exact courseTitle from ApprovedCourses sheet (unless locked by current course view)." },
    { Sheet: "CodingQuestions", Field: "level", Required: "Yes", Description: "Must be one of: basic, intermediate, advanced." },
    { Sheet: "CodingQuestions", Field: "questionNumber", Required: "Yes", Description: "Positive integer unique for each (courseId, level) pair." },
    { Sheet: "CodingQuestions", Field: "title & description", Required: "Yes", Description: "Problem title and problem statement (description / problemStatement)." },
    { Sheet: "CodingQuestions", Field: "inputFormat / outputFormat / constraints", Required: "Optional", Description: "Formatting details and constraints shown in Monaco left panel." },
    { Sheet: "CodingQuestions", Field: "marks", Required: "Yes", Description: "Numeric positive score (default 10)." },
    { Sheet: "CodingQuestions", Field: "cpuLimit / memoryLimit", Required: "Optional", Description: "Execution CPU limit in seconds (default 5) and memory limit in MB (default 256)." },
    { Sheet: "CodingQuestions", Field: "allowedCompilers", Required: "Optional", Description: "Comma-separated compiler IDs (e.g. python-3.12,java-17) or blank for all active languages." },
    { Sheet: "CodingQuestions", Field: "isActive", Required: "Optional", Description: "true or false (defaults to true)." },
    { Sheet: "SampleCases", Field: "courseId, level, questionNumber, input, expectedOutput, weight", Required: "At least 1 per question", Description: "Public sample cases joined to CodingQuestions by (courseId, level, questionNumber)." },
    { Sheet: "HiddenCases", Field: "courseId, level, questionNumber, input, expectedOutput, weight", Required: "At least 1 per question", Description: "Private evaluation cases stored ONLY in codingQuestionKeys with test-case weights." },
    { Sheet: "Limit", Field: "Max Test Cases", Required: "Mandatory", Description: `Combined SampleCases + HiddenCases per question must not exceed ${MAX_ONLINE_COMPILER_TESTS} (OnlineCompiler.io Free Plan).` },
    { Sheet: "JSON Upload", Field: "Alternative Format", Required: "Supported", Description: "You may upload a .json array (or { questions: [...] }) with embedded sampleCases: [...] and hiddenCases: [...] arrays." }
  ];

  return { codingQuestionsRows, sampleCasesRows, hiddenCasesRows, coursesRefRows, guideRows };
}

function downloadCodingQuestionTemplate() {
  if (!window.XLSX) {
    return showError($("dashboardErrorBanner"), "Excel library failed to load. Please refresh and try again.");
  }

  const {
    codingQuestionsRows,
    sampleCasesRows,
    hiddenCasesRows,
    coursesRefRows,
    guideRows
  } = buildCodingTemplateWorkbookData();

  const wb = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(codingQuestionsRows), "CodingQuestions");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(sampleCasesRows), "SampleCases");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(hiddenCasesRows), "HiddenCases");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(coursesRefRows), "ApprovedCourses");
  window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(guideRows), "Guide");
  window.XLSX.writeFile(wb, "Rohil-NextGen-Coding-Questions-Template.xlsx");
}

function resetCodingImportModal() {
  state.codingImportPreview = null;
  if ($("codingImportFileInput")) $("codingImportFileInput").value = "";

  const scopedCourse = state.selectedQuestionCourseId ? COURSE_BY_ID.get(state.selectedQuestionCourseId) : null;
  if (scopedCourse) {
    setCodingImportMessage(
      $("codingImportScopeNotice"),
      `Course Scope Active (${scopedCourse.title}): Uploaded coding questions will be validated for "${scopedCourse.title}" (${scopedCourse.courseId}). Switch to "All Courses" view to import multiple courses in one file.`
    );
  } else {
    setCodingImportMessage($("codingImportScopeNotice"), "");
  }

  showError($("codingImportError"), "");
  setCodingImportMessage($("codingImportSuccess"), "");

  $("codingImportSummaryStrip")?.classList.add("rn-hidden");
  $("codingImportErrorsSection")?.classList.add("rn-hidden");
  $("codingImportPreviewSection")?.classList.add("rn-hidden");
  $("codingImportConfirmBox")?.classList.add("rn-hidden");
  $("codingImportProgressWrap")?.classList.add("rn-hidden");

  if ($("codingImportErrorsWrap")) $("codingImportErrorsWrap").innerHTML = "";
  if ($("codingImportPreviewWrap")) $("codingImportPreviewWrap").innerHTML = "";
  if ($("codingImportConfirmCheckbox")) $("codingImportConfirmCheckbox").checked = false;
  if ($("confirmCodingImportBtn")) {
    $("confirmCodingImportBtn").disabled = true;
    $("confirmCodingImportBtn").textContent = "Import Valid Coding Questions";
  }
  if ($("codingImportProgressBar")) $("codingImportProgressBar").style.width = "0%";
  if ($("codingImportProgressPct")) $("codingImportProgressPct").textContent = "0%";
}

function openCodingImportModal() {
  resetCodingImportModal();
  $("codingImportModal")?.classList.remove("rn-hidden");
}

function closeCodingImportModal() {
  if (state.isCodingImporting) return;
  $("codingImportModal")?.classList.add("rn-hidden");
}

function findWorkbookSheetByNames(workbook, candidateNames) {
  const sheetMap = new Map(
    (workbook.SheetNames || []).map((name) => [name.trim().toLowerCase().replace(/[\s_-]+/g, ""), name])
  );
  for (const candidate of candidateNames) {
    const actualName = sheetMap.get(candidate.toLowerCase().replace(/[\s_-]+/g, ""));
    if (actualName) return workbook.Sheets[actualName];
  }
  return null;
}

function parseCodingWorkbook(arrayBuffer) {
  if (!window.XLSX) {
    throw new Error("Excel parser library (SheetJS) is not available.");
  }
  const workbook = window.XLSX.read(arrayBuffer, { type: "array" });
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error("The uploaded Excel workbook contains no sheets.");
  }

  let qSheet = findWorkbookSheetByNames(workbook, ["CodingQuestions", "CodingQuestion", "Questions"]);
  if (!qSheet && workbook.SheetNames.length > 0) {
    const firstNonMeta = workbook.SheetNames.find(
      (n) => !["samplecases", "sampletests", "hiddencases", "hiddentests", "approvedcourses", "guide", "instructions"].includes(
        n.trim().toLowerCase().replace(/[\s_-]+/g, "")
      )
    );
    qSheet = firstNonMeta ? workbook.Sheets[firstNonMeta] : null;
  }
  if (!qSheet) {
    throw new Error('Missing "CodingQuestions" worksheet in uploaded Excel file.');
  }

  const rawQuestions = window.XLSX.utils.sheet_to_json(qSheet, { defval: "" });
  const sampleSheet = findWorkbookSheetByNames(workbook, ["SampleCases", "SampleTests", "SampleTestCases"]);
  const hiddenSheet = findWorkbookSheetByNames(workbook, ["HiddenCases", "HiddenTests", "HiddenTestCases"]);

  const rawSampleRows = sampleSheet ? window.XLSX.utils.sheet_to_json(sampleSheet, { defval: "" }) : [];
  const rawHiddenRows = hiddenSheet ? window.XLSX.utils.sheet_to_json(hiddenSheet, { defval: "" }) : [];

  const casesByKey = new Map();
  const orphanErrors = [];

  const ingestCaseSheetRows = (rows, bucket, sheetLabel) => {
    rows.forEach((rawRow, idx) => {
      const rowNum = idx + 2;
      const nr = normalizeCodingRowKeys(rawRow);
      const rawCourse = pickCodingNormField(nr, ["courseid", "course", "coursetitle"]);
      const course = resolveCodingCourse(rawCourse);
      const level = String(pickCodingNormField(nr, ["level", "assessmentlevel"]) ?? "").trim().toLowerCase();
      const qNum = Number(pickCodingNormField(nr, ["questionnumber", "qno", "questionno"]));
      const input = pickCodingNormField(nr, ["input", "stdin"]);
      const expectedOutput = pickCodingNormField(nr, ["expectedoutput", "output", "expected"]);
      const weight = pickCodingNormField(nr, ["weight", "marksweight"]);
      const explanation = pickCodingNormField(nr, ["explanation", "note"]);

      const hasAnyValue = [rawCourse, level, qNum, input, expectedOutput, weight].some(
        (v) => v !== undefined && v !== null && String(v).trim() !== ""
      );
      if (!hasAnyValue) return;

      if (!course || !ASSESSMENT_LEVELS[level] || !Number.isInteger(qNum) || qNum < 1) {
        orphanErrors.push({
          rowLabel: `${sheetLabel} Row ${rowNum}`,
          courseLabel: String(rawCourse || "-"),
          level: level || "-",
          questionNumber: Number.isInteger(qNum) ? qNum : "-",
          title: "-",
          errors: [`Invalid courseId/level/questionNumber key in ${sheetLabel} row ${rowNum}.`]
        });
        return;
      }

      const compositeKey = `${course.courseId}::${level}::${qNum}`;
      if (!casesByKey.has(compositeKey)) {
        casesByKey.set(compositeKey, { sample: [], hidden: [], matched: false, rawRefs: [] });
      }
      const tc = {
        input: input !== undefined && input !== null ? String(input) : "",
        expectedOutput: expectedOutput !== undefined && expectedOutput !== null ? String(expectedOutput) : ""
      };
      if (weight !== undefined && weight !== null && String(weight).trim() !== "") {
        tc.weight = weight;
      }
      if (explanation !== undefined && explanation !== null && String(explanation).trim() !== "") {
        tc.explanation = String(explanation).trim();
      }
      casesByKey.get(compositeKey)[bucket].push(tc);
      casesByKey.get(compositeKey).rawRefs.push({
        rowLabel: `${sheetLabel} Row ${rowNum}`,
        courseLabel: course.title,
        level,
        questionNumber: qNum
      });
    });
  };

  ingestCaseSheetRows(rawSampleRows, "sample", "SampleCases");
  ingestCaseSheetRows(rawHiddenRows, "hidden", "HiddenCases");

  const records = rawQuestions
    .map((rawRow, idx) => {
      const rowNum = idx + 2;
      const nr = normalizeCodingRowKeys(rawRow);
      const rawCourse = pickCodingNormField(nr, ["courseid", "course", "coursetitle"]) ?? "";
      const rawLevel = pickCodingNormField(nr, ["level", "assessmentlevel"]) ?? "";
      const rawQNum = pickCodingNormField(nr, ["questionnumber", "qno", "questionno"]);
      const title = pickCodingNormField(nr, ["title", "problemtitle"]) ?? "";
      const description = pickCodingNormField(nr, ["description", "problemstatement", "statement"]) ?? "";

      const hasAnyContent = [rawCourse, rawLevel, rawQNum, title, description].some(
        (v) => v !== undefined && v !== null && String(v).trim() !== ""
      );
      if (!hasAnyContent) return null;

      const resolvedCourse = resolveCodingCourse(rawCourse);
      const normLevel = String(rawLevel).trim().toLowerCase();
      const parsedQNum = Number(rawQNum);
      const compositeKey = resolvedCourse && ASSESSMENT_LEVELS[normLevel] && Number.isInteger(parsedQNum) && parsedQNum >= 1
        ? `${resolvedCourse.courseId}::${normLevel}::${parsedQNum}`
        : null;

      const linkedBucket = compositeKey ? casesByKey.get(compositeKey) : null;
      if (linkedBucket) linkedBucket.matched = true;

      const inlineSamples = pickCodingNormField(nr, ["samplecases", "samples", "publiccases"]);
      const indexedSamples = extractIndexedCasesFromNormRow(nr, "sample");
      const sheetSamples = linkedBucket ? linkedBucket.sample : [];

      let mergedSamples = sheetSamples;
      if (typeof inlineSamples === "string" && inlineSamples.trim()) {
        mergedSamples = sheetSamples.length === 0 && indexedSamples.length === 0
          ? inlineSamples
          : [...sheetSamples, ...indexedSamples];
      } else if (Array.isArray(inlineSamples)) {
        mergedSamples = [...inlineSamples, ...indexedSamples, ...sheetSamples];
      } else if (indexedSamples.length > 0) {
        mergedSamples = [...indexedSamples, ...sheetSamples];
      }

      const inlineHidden = pickCodingNormField(nr, ["hiddencases", "hiddentests", "privatecases"]);
      const indexedHidden = extractIndexedCasesFromNormRow(nr, "hidden");
      const sheetHidden = linkedBucket ? linkedBucket.hidden : [];

      let mergedHidden = sheetHidden;
      if (typeof inlineHidden === "string" && inlineHidden.trim()) {
        mergedHidden = sheetHidden.length === 0 && indexedHidden.length === 0
          ? inlineHidden
          : [...sheetHidden, ...indexedHidden];
      } else if (Array.isArray(inlineHidden)) {
        mergedHidden = [...inlineHidden, ...indexedHidden, ...sheetHidden];
      } else if (indexedHidden.length > 0) {
        mergedHidden = [...indexedHidden, ...sheetHidden];
      }

      return {
        rowLabel: `CodingQuestions Row ${rowNum}`,
        raw: {
          courseId: rawCourse,
          level: rawLevel,
          questionNumber: rawQNum,
          title,
          description,
          inputFormat: pickCodingNormField(nr, ["inputformat", "inputdescription"]) ?? "",
          outputFormat: pickCodingNormField(nr, ["outputformat", "outputdescription"]) ?? "",
          constraints: pickCodingNormField(nr, ["constraints"]) ?? "",
          marks: pickCodingNormField(nr, ["marks", "maxscore", "score"]),
          cpuLimit: pickCodingNormField(nr, ["cpulimit", "cputimelimitsec", "cputime"]),
          memoryLimit: pickCodingNormField(nr, ["memorylimit", "memorylimitmb", "memory"]),
          memoryLimitKb: pickCodingNormField(nr, ["memorylimitkb"]),
          allowedCompilers: pickCodingNormField(nr, ["allowedcompilers", "compilers", "languages"]),
          isActive: pickCodingNormField(nr, ["isactive", "status"]),
          sampleCases: mergedSamples,
          hiddenCases: mergedHidden,
          sampleSolution: pickCodingNormField(nr, ["samplesolution", "referencesolution", "solution"]) ?? "",
          solutionExplanation: pickCodingNormField(nr, ["solutionexplanation", "explanation"]) ?? ""
        }
      };
    })
    .filter(Boolean);

  casesByKey.forEach((bucket, key) => {
    if (!bucket.matched) {
      bucket.rawRefs.forEach((ref) => {
        orphanErrors.push({
          rowLabel: ref.rowLabel,
          courseLabel: ref.courseLabel,
          level: ref.level,
          questionNumber: ref.questionNumber,
          title: "-",
          errors: [`No matching coding question (${key}) found in CodingQuestions sheet.`]
        });
      });
    }
  });

  return { records, orphanErrors };
}

function parseCodingJsonText(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (_err) {
    throw new Error("Invalid JSON file. Please verify the JSON syntax.");
  }

  let list;
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && typeof parsed === "object") {
    if (Array.isArray(parsed.questions)) list = parsed.questions;
    else if (Array.isArray(parsed.codingQuestions)) list = parsed.codingQuestions;
    else if (Array.isArray(parsed.items)) list = parsed.items;
    else if ("title" in parsed || "questionNumber" in parsed) list = [parsed];
  }

  if (!Array.isArray(list)) {
    throw new Error('JSON must be an array of coding questions or an object containing "codingQuestions" or "questions".');
  }

  const records = list.map((item, idx) => {
    const safeItem = item && typeof item === "object" && !Array.isArray(item) ? item : {};
    const nr = normalizeCodingRowKeys(safeItem);
    return {
      rowLabel: `JSON Item #${idx + 1}`,
      raw: {
        courseId: safeItem.courseId ?? safeItem.course ?? safeItem.courseTitle ?? pickCodingNormField(nr, ["courseid", "course", "coursetitle"]) ?? "",
        level: safeItem.level ?? pickCodingNormField(nr, ["level", "assessmentlevel"]) ?? "",
        questionNumber: safeItem.questionNumber ?? pickCodingNormField(nr, ["questionnumber", "qno", "questionno"]),
        title: safeItem.title ?? pickCodingNormField(nr, ["title", "problemtitle"]) ?? "",
        description: safeItem.description ?? safeItem.problemStatement ?? pickCodingNormField(nr, ["description", "problemstatement", "statement"]) ?? "",
        inputFormat: safeItem.inputFormat ?? pickCodingNormField(nr, ["inputformat", "inputdescription"]) ?? "",
        outputFormat: safeItem.outputFormat ?? pickCodingNormField(nr, ["outputformat", "outputdescription"]) ?? "",
        constraints: safeItem.constraints ?? pickCodingNormField(nr, ["constraints"]) ?? "",
        marks: safeItem.marks ?? pickCodingNormField(nr, ["marks", "maxscore", "score"]),
        cpuLimit: safeItem.cpuLimit ?? safeItem.cpuTimeLimitSec ?? pickCodingNormField(nr, ["cpulimit", "cputimelimitsec", "cputime"]),
        memoryLimit: safeItem.memoryLimit ?? safeItem.memoryLimitMb ?? pickCodingNormField(nr, ["memorylimit", "memorylimitmb", "memory"]),
        memoryLimitKb: safeItem.memoryLimitKb ?? pickCodingNormField(nr, ["memorylimitkb"]),
        allowedCompilers: safeItem.allowedCompilers ?? pickCodingNormField(nr, ["allowedcompilers", "compilers", "languages"]),
        isActive: safeItem.isActive ?? safeItem.status ?? pickCodingNormField(nr, ["isactive", "status"]),
        sampleCases: safeItem.sampleCases ?? safeItem.samples ?? safeItem.publicCases ?? pickCodingNormField(nr, ["samplecases", "samples", "publiccases"]),
        hiddenCases: safeItem.hiddenCases ?? safeItem.hiddenTests ?? safeItem.privateCases ?? pickCodingNormField(nr, ["hiddencases", "hiddentests", "privatecases"]),
        sampleSolution: safeItem.sampleSolution ?? safeItem.referenceSolution ?? pickCodingNormField(nr, ["samplesolution", "referencesolution", "solution"]) ?? "",
        solutionExplanation: safeItem.solutionExplanation ?? safeItem.explanation ?? pickCodingNormField(nr, ["solutionexplanation", "explanation"]) ?? ""
      }
    };
  });

  return { records, orphanErrors: [] };
}

function renderCodingImportResults({ totalCount, validItems, errorItems }) {
  if ($("codingImportTotalCount")) $("codingImportTotalCount").textContent = String(totalCount);
  if ($("codingImportValidCount")) $("codingImportValidCount").textContent = String(validItems.length);
  if ($("codingImportInvalidCount")) $("codingImportInvalidCount").textContent = String(errorItems.length);
  $("codingImportSummaryStrip")?.classList.remove("rn-hidden");

  if (errorItems.length > 0) {
    $("codingImportErrorsSection")?.classList.remove("rn-hidden");
    if ($("codingImportErrorsWrap")) {
      $("codingImportErrorsWrap").innerHTML = `
        <table class="rn-table">
          <thead>
            <tr>
              <th>Row / Item</th>
              <th>Course &amp; Level</th>
              <th>Q#</th>
              <th>Error Details</th>
            </tr>
          </thead>
          <tbody>
            ${errorItems.map((err) => `
              <tr>
                <td>${escapeHtml(err.rowLabel)}</td>
                <td>${escapeHtml(`${err.courseLabel || "-"} / ${err.level || "-"}`)}</td>
                <td>${escapeHtml(String(err.questionNumber ?? "-"))}</td>
                <td style="color:#991B1B;white-space:normal;">${err.errors.map((m) => escapeHtml(m)).join("<br>")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }
  } else {
    $("codingImportErrorsSection")?.classList.add("rn-hidden");
    if ($("codingImportErrorsWrap")) $("codingImportErrorsWrap").innerHTML = "";
  }

  if (validItems.length > 0) {
    $("codingImportPreviewSection")?.classList.remove("rn-hidden");
    if ($("codingImportPreviewWrap")) {
      $("codingImportPreviewWrap").innerHTML = `
        <table class="rn-table">
          <thead>
            <tr>
              <th>Row</th>
              <th>Course</th>
              <th>Level</th>
              <th>Q#</th>
              <th>Title</th>
              <th>Marks</th>
              <th>Limits</th>
              <th>Compilers</th>
              <th>Cases (Sample / Hidden Wt)</th>
            </tr>
          </thead>
          <tbody>
            ${validItems.map(({ rowLabel, data }) => {
              const hiddenWeightSum = data.hiddenCases.reduce((sum, tc) => sum + tc.weight, 0);
              const compilerText = data.allowedCompilers.length > 0 ? data.allowedCompilers.join(", ") : "All active";
              return `
                <tr>
                  <td>${escapeHtml(rowLabel)}</td>
                  <td>${escapeHtml(data.courseTitle)}</td>
                  <td><span class="rn-badge rn-badge-neutral">${escapeHtml(data.level)}</span></td>
                  <td>#${data.questionNumber}</td>
                  <td class="rn-q-preview-cell">${escapeHtml(data.title)}</td>
                  <td>${data.marks}</td>
                  <td>${data.cpuLimit}s / ${data.memoryLimit}MB</td>
                  <td style="font-size:0.78rem;">${escapeHtml(compilerText)}</td>
                  <td style="font-size:0.8rem;">
                    ${data.sampleCases.length} sample &bull; ${data.hiddenCases.length} hidden (wt ${hiddenWeightSum})
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;
    }

    $("codingImportConfirmBox")?.classList.remove("rn-hidden");
    if ($("codingImportConfirmLabel")) {
      $("codingImportConfirmLabel").textContent = errorItems.length > 0
        ? `Confirm importing ${validItems.length} valid coding question(s) (skipping ${errorItems.length} issue row(s)) into codingQuestions and codingQuestionKeys.`
        : `Confirm importing all ${validItems.length} valid coding question(s) into codingQuestions and codingQuestionKeys.`;
    }
    if ($("codingImportConfirmCheckbox")) $("codingImportConfirmCheckbox").checked = false;
    if ($("confirmCodingImportBtn")) $("confirmCodingImportBtn").disabled = true;
  } else {
    $("codingImportPreviewSection")?.classList.add("rn-hidden");
    $("codingImportConfirmBox")?.classList.add("rn-hidden");
    if ($("confirmCodingImportBtn")) $("confirmCodingImportBtn").disabled = true;
  }
}

async function handleCodingImportFileSelected(file) {
  if (!file) return;
  showError($("codingImportError"), "");
  setCodingImportMessage($("codingImportSuccess"), "");
  $("codingImportProgressWrap")?.classList.add("rn-hidden");

  try {
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    let parsed;
    if (ext === "json") {
      const text = await file.text();
      parsed = parseCodingJsonText(text);
    } else if (ext === "xlsx" || ext === "xls") {
      const buf = await file.arrayBuffer();
      parsed = parseCodingWorkbook(buf);
    } else {
      throw new Error("Unsupported file format. Please upload an .xlsx, .xls, or .json file.");
    }

    const { records, orphanErrors } = parsed;
    if (records.length === 0 && orphanErrors.length === 0) {
      throw new Error("No coding questions found in the uploaded file.");
    }
    if (records.length > MAX_QUESTIONS_PER_BATCH) {
      throw new Error(`Maximum ${MAX_QUESTIONS_PER_BATCH} coding questions per upload batch (found ${records.length}).`);
    }

    const validItems = [];
    const errorItems = [...orphanErrors];
    const batchUsedKeys = new Set();

    records.forEach((rec) => {
      const res = validateCodingQuestionFields(rec.raw, {
        extraReservedKeys: batchUsedKeys,
        expectedCourseId: state.selectedQuestionCourseId || null
      });
      if (res.valid) {
        batchUsedKeys.add(`${res.data.courseId}::${res.data.level}::${res.data.questionNumber}`);
        validItems.push({ rowLabel: rec.rowLabel, data: res.data });
      } else {
        const maybeCourse = resolveCodingCourse(rec.raw.courseId);
        errorItems.push({
          rowLabel: rec.rowLabel,
          courseLabel: maybeCourse ? maybeCourse.title : String(rec.raw.courseId || "-"),
          level: String(rec.raw.level || "-").trim().toLowerCase() || "-",
          questionNumber: rec.raw.questionNumber ?? "-",
          title: String(rec.raw.title || "-"),
          errors: res.errors
        });
      }
    });

    state.codingImportPreview = { validItems, errorItems };
    renderCodingImportResults({
      totalCount: records.length,
      validItems,
      errorItems
    });
  } catch (err) {
    state.codingImportPreview = null;
    $("codingImportSummaryStrip")?.classList.add("rn-hidden");
    $("codingImportErrorsSection")?.classList.add("rn-hidden");
    $("codingImportPreviewSection")?.classList.add("rn-hidden");
    $("codingImportConfirmBox")?.classList.add("rn-hidden");
    showError($("codingImportError"), err?.message || "Failed to parse uploaded coding questions file.");
  }
}

async function executeCodingBulkImport() {
  if (state.isCodingImporting) return;
  const preview = state.codingImportPreview;
  if (!preview || !preview.validItems || preview.validItems.length === 0) return;

  showError($("codingImportError"), "");
  setCodingImportMessage($("codingImportSuccess"), "");

  const btn = $("confirmCodingImportBtn");
  const total = preview.validItems.length;
  state.isCodingImporting = true;
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Importing...";
  }
  $("codingImportProgressWrap")?.classList.remove("rn-hidden");

  const CHUNK_SIZE = 50; // 50 coding questions = 100 writes (well below Firestore 500 writeBatch cap)
  let importedCount = 0;
  const runtimeErrors = [...preview.errorItems];
  const remainingValid = [];

  try {
    await requireAdminUser();

    for (let start = 0; start < total; start += CHUNK_SIZE) {
      const chunk = preview.validItems.slice(start, start + CHUNK_SIZE);
      const batch = writeBatch(db);
      chunk.forEach(({ data }) => {
        const docRef = doc(collection(db, COLLECTIONS.codingQuestions));
        const keyRef = doc(db, CODING_KEYS_COLLECTION, docRef.id);
        const { questionPayload, keyPayload } = buildCodingQuestionPayloads(data, { isNew: true });
        batch.set(docRef, questionPayload, { merge: true });
        batch.set(keyRef, keyPayload, { merge: true });
      });

      try {
        await batch.commit();
        importedCount += chunk.length;
      } catch (chunkErr) {
        chunk.forEach((item) => {
          remainingValid.push(item);
          runtimeErrors.push({
            rowLabel: item.rowLabel,
            courseLabel: item.data.courseTitle,
            level: item.data.level,
            questionNumber: item.data.questionNumber,
            title: item.data.title,
            errors: [chunkErr?.message || "Firestore batch commit failed."]
          });
        });
      }

      const processed = Math.min(start + chunk.length, total);
      const pct = Math.round((processed / total) * 100);
      if ($("codingImportProgressText")) {
        $("codingImportProgressText").textContent = `Processed ${processed} of ${total} coding questions...`;
      }
      if ($("codingImportProgressPct")) $("codingImportProgressPct").textContent = `${pct}%`;
      if ($("codingImportProgressBar")) $("codingImportProgressBar").style.width = `${pct}%`;
    }

    if (importedCount > 0) {
      await loadQuestionsData();
    }

    state.codingImportPreview = null;
    if ($("codingImportConfirmBox")) $("codingImportConfirmBox").classList.add("rn-hidden");
    if ($("codingImportConfirmCheckbox")) $("codingImportConfirmCheckbox").checked = false;

    const failedDuringSave = remainingValid.length;
    if (failedDuringSave === 0) {
      setCodingImportMessage(
        $("codingImportSuccess"),
        runtimeErrors.length > 0
          ? `Imported ${importedCount} coding question(s) into Firestore (${runtimeErrors.length} invalid/unmatched row(s) skipped).`
          : `Successfully imported ${importedCount} coding question(s) into codingQuestions and codingQuestionKeys.`
      );
      showInfo(
        $("dashboardInfoBanner"),
        `Bulk coding import complete: ${importedCount} coding question(s) added.`
      );
    } else {
      renderCodingImportResults({
        totalCount: total + preview.errorItems.length,
        validItems: [],
        errorItems: runtimeErrors
      });
      if (importedCount > 0) {
        setCodingImportMessage(
          $("codingImportSuccess"),
          `Partially imported ${importedCount} coding question(s); ${failedDuringSave} failed during save.`
        );
      }
      showError(
        $("codingImportError"),
        `${failedDuringSave} valid coding question(s) failed to save. Review the error table below.`
      );
    }
  } catch (err) {
    showError($("codingImportError"), err?.message || "Failed to import coding questions.");
  } finally {
    state.isCodingImporting = false;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Import Valid Coding Questions";
    }
  }
}

function closeAllQuestionModals() {
  closeQuestionEditorModal();
  closeCodingEditorModal();
  closeQuestionViewModal();
  closeQuestionDeleteModal();
  if (!state.isBulkUploading) closeBulkUploadModal();
  if (!state.isCodingImporting) closeCodingImportModal();
}

function openSidebar() {
  $("adminSidebar")?.classList.add("open");
  $("sidebarBackdrop")?.classList.remove("rn-hidden");
}

function closeSidebar() {
  $("adminSidebar")?.classList.remove("open");
  $("sidebarBackdrop")?.classList.add("rn-hidden");
}

function showAdminGate(errorMsg = "") {
  $("adminLoginForm")?.reset();
  if ($("adminEmail")) $("adminEmail").value = "";
  if ($("adminPassword")) $("adminPassword").value = "";
  $("adminDashboardShell")?.classList.add("rn-hidden");
  $("adminGateSection")?.classList.remove("rn-hidden");
  $("adminGateLoading")?.classList.add("rn-hidden");
  $("adminLoginWrapper")?.classList.remove("rn-hidden");
  showError($("adminGateError"), errorMsg);
}

function bindEvents() {
  $("toggleAdminPassword")?.addEventListener("click", () => {
    const input = $("adminPassword");
    if (!input) return;
    const isPwd = input.type === "password";
    input.type = isPwd ? "text" : "password";
    const icon = $("toggleAdminPassword")?.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-eye", !isPwd);
      icon.classList.toggle("fa-eye-slash", isPwd);
    }
  });

  $("adminLoginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state.isAdminSigningIn) return;
    const email = ($("adminEmail")?.value || "").trim().toLowerCase();
    const password = $("adminPassword")?.value || "";
    const btn = $("adminLoginBtn");
    showError($("adminGateError"), "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
      showError($("adminGateError"), "Please enter your administrator email and password.");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Verifying Admin Access...";
    }

    state.isAdminSigningIn = true;
    try {
      if (typeof firebaseConfigMod.ensureAuthPersistence === "function") {
        await firebaseConfigMod.ensureAuthPersistence(auth);
      }
      const cred = await signInWithEmailAndPassword(auth, email, password);
      $("adminGateLoading")?.classList.remove("rn-hidden");
      $("adminLoginWrapper")?.classList.add("rn-hidden");
      const seq = ++state.authEventSeq;
      state.isAdminSigningIn = false;
      const authorized = await handleAuthenticatedAdminUser(cred.user, seq);
      if (authorized && state.authEventSeq === seq) {
        $("adminLoginForm")?.reset();
      }
    } catch (err) {
      state.isAdminSigningIn = false;
      showAdminGate(
        err?.code === "auth/invalid-credential" || err?.code === "auth/wrong-password" || err?.code === "auth/user-not-found"
          ? "Invalid administrator email or password."
          : err?.message || "Administrator sign-in failed."
      );
    } finally {
      state.isAdminSigningIn = false;
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-right-to-bracket" aria-hidden="true"></i> Sign In as Administrator';
      }
    }
  });

  $("adminLogoutBtn")?.addEventListener("click", async () => {
    state.authEventSeq += 1;
    closeStudentDetailModal();
    closeAllQuestionModals();
    await signOut(auth);
  });

  document.querySelectorAll(".rn-nav-btn[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  $("openSidebarBtn")?.addEventListener("click", openSidebar);
  $("closeSidebarBtn")?.addEventListener("click", closeSidebar);
  $("sidebarBackdrop")?.addEventListener("click", closeSidebar);

  ["searchInput", "courseFilter", "dateFromFilter", "dateToFilter"].forEach((id) => {
    $(id)?.addEventListener("input", renderFilteredViews);
    $(id)?.addEventListener("change", renderFilteredViews);
  });

  $("clearFiltersBtn")?.addEventListener("click", () => {
    if ($("searchInput")) $("searchInput").value = "";
    if ($("courseFilter")) $("courseFilter").value = "";
    if ($("dateFromFilter")) $("dateFromFilter").value = "";
    if ($("dateToFilter")) $("dateToFilter").value = "";
    renderFilteredViews();
  });

  $("refreshDataBtn")?.addEventListener("click", loadAdminData);
  $("exportExcelBtn")?.addEventListener("click", exportFilteredDataToExcel);

  // Question Management Filters & Toolbar
  ["qSearchInput", "qCourseFilter", "qLevelFilter", "qStatusFilter"].forEach((id) => {
    $(id)?.addEventListener("input", renderFilteredQuestions);
    $(id)?.addEventListener("change", renderFilteredQuestions);
  });

  $("qClearFiltersBtn")?.addEventListener("click", () => {
    if ($("qSearchInput")) $("qSearchInput").value = "";
    if ($("qCourseFilter")) $("qCourseFilter").value = state.selectedQuestionCourseId || "";
    if ($("qLevelFilter")) $("qLevelFilter").value = "";
    if ($("qStatusFilter")) $("qStatusFilter").value = "all";
    renderFilteredQuestions();
  });

  $("qCourseCardsGrid")?.addEventListener("click", (e) => {
    const cardBtn = e.target.closest("[data-q-course-select]");
    if (!cardBtn) return;
    const courseId = cardBtn.getAttribute("data-q-course-select");
    if (courseId) selectQuestionCourse(courseId);
  });

  $("qBackToAllCoursesBtn")?.addEventListener("click", () => {
    selectQuestionCourse(null);
  });

  $("qModeMcqBtn")?.addEventListener("click", () => setQuestionMode("mcq"));
  $("qModeCodingBtn")?.addEventListener("click", () => setQuestionMode("coding"));

  $("openAddQuestionBtn")?.addEventListener("click", () => openQuestionEditorModal(null));
  $("openCodingImportBtn")?.addEventListener("click", openCodingImportModal);
  $("openAddCodingQuestionBtn")?.addEventListener("click", () => openCodingEditorModal(null));
  $("downloadQuestionTemplateBtn")?.addEventListener("click", downloadQuestionTemplate);
  $("openBulkUploadBtn")?.addEventListener("click", openBulkUploadModal);

  $("questionsTableWrap")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-q-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-q-action");
    const qid = btn.getAttribute("data-qid");
    if (!qid) return;
    if (action === "view") openQuestionViewModal(qid);
    else if (action === "edit") {
      if (state.questionMode === "coding") openCodingEditorModal(qid);
      else openQuestionEditorModal(qid);
    } else if (action === "toggle") toggleQuestionStatus(qid);
    else if (action === "delete") openQuestionDeleteModal(qid);
  });

  // Add/Edit Coding Question Modal
  $("cqCourse")?.addEventListener("change", updateSuggestedCodingNumberIfAdding);
  $("cqLevel")?.addEventListener("change", updateSuggestedCodingNumberIfAdding);
  $("cqAddSampleCaseBtn")?.addEventListener("click", () => addTestCaseRow("sample", {}));
  $("cqAddHiddenCaseBtn")?.addEventListener("click", () => addTestCaseRow("hidden", {}));
  $("codingEditorForm")?.addEventListener("submit", handleCodingEditorSubmit);
  $("closeCodingEditorBtn")?.addEventListener("click", closeCodingEditorModal);
  $("cancelCodingEditorBtn")?.addEventListener("click", closeCodingEditorModal);
  $("codingEditorModal")?.addEventListener("click", (e) => {
    if (e.target === $("codingEditorModal")) closeCodingEditorModal();
  });

  // Add/Edit Question Modal
  $("qCourse")?.addEventListener("change", updateSuggestedQuestionNumberIfAdding);
  $("qLevel")?.addEventListener("change", updateSuggestedQuestionNumberIfAdding);
  $("questionEditorForm")?.addEventListener("submit", handleQuestionEditorSubmit);
  $("closeQuestionEditorBtn")?.addEventListener("click", closeQuestionEditorModal);
  $("cancelQuestionEditorBtn")?.addEventListener("click", closeQuestionEditorModal);
  $("questionEditorModal")?.addEventListener("click", (e) => {
    if (e.target === $("questionEditorModal")) closeQuestionEditorModal();
  });

  // View Question Modal
  $("closeQuestionViewBtn")?.addEventListener("click", closeQuestionViewModal);
  $("questionViewModal")?.addEventListener("click", (e) => {
    if (e.target === $("questionViewModal")) closeQuestionViewModal();
  });

  // Delete Question Modal
  $("closeQuestionDeleteBtn")?.addEventListener("click", closeQuestionDeleteModal);
  $("cancelQuestionDeleteBtn")?.addEventListener("click", closeQuestionDeleteModal);
  $("confirmQuestionDeleteBtn")?.addEventListener("click", confirmQuestionDeletion);
  $("deactivateInsteadBtn")?.addEventListener("click", async () => {
    const qid = state.pendingDeleteQuestionId;
    const dtype = state.pendingDeleteType;
    closeQuestionDeleteModal();
    if (qid) await toggleQuestionStatus(qid, false, dtype);
  });
  $("questionDeleteModal")?.addEventListener("click", (e) => {
    if (e.target === $("questionDeleteModal")) closeQuestionDeleteModal();
  });

  // Coding Bulk Import Modal
  $("closeCodingImportBtn")?.addEventListener("click", closeCodingImportModal);
  $("cancelCodingImportBtn")?.addEventListener("click", closeCodingImportModal);
  $("codingImportModal")?.addEventListener("click", (e) => {
    if (e.target === $("codingImportModal")) closeCodingImportModal();
  });
  $("codingTemplateModalBtn")?.addEventListener("click", downloadCodingQuestionTemplate);
  $("codingImportFileInput")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) return handleCodingImportFileSelected(file);
  });
  $("codingImportConfirmCheckbox")?.addEventListener("change", (e) => {
    if ($("confirmCodingImportBtn")) {
      const hasValid = (state.codingImportPreview?.validItems?.length || 0) > 0;
      $("confirmCodingImportBtn").disabled = !e.target.checked || !hasValid || state.isCodingImporting;
    }
  });
  $("confirmCodingImportBtn")?.addEventListener("click", executeCodingBulkImport);

  // Bulk Upload Modal
  $("closeBulkUploadBtn")?.addEventListener("click", closeBulkUploadModal);
  $("cancelBulkUploadBtn")?.addEventListener("click", closeBulkUploadModal);
  $("bulkTemplateModalBtn")?.addEventListener("click", downloadQuestionTemplate);
  $("bulkUploadFileInput")?.addEventListener("change", (e) => {
    handleBulkFileSelected(e.target.files?.[0] || null);
  });
  $("bulkConfirmCheckbox")?.addEventListener("change", () => {
    if ($("confirmBulkUploadBtn")) {
      $("confirmBulkUploadBtn").disabled = !(
        state.bulkPreview?.validRows?.length && $("bulkConfirmCheckbox")?.checked
      );
    }
  });
  $("confirmBulkUploadBtn")?.addEventListener("click", executeBulkUpload);
  $("bulkUploadModal")?.addEventListener("click", (e) => {
    if (e.target === $("bulkUploadModal")) closeBulkUploadModal();
  });

  $("closeStudentModalBtn")?.addEventListener("click", closeStudentDetailModal);
  $("allAttemptsWrap")?.addEventListener("click", (e) => {
    const btn = e.target.closest?.('[data-attempt-action="retry-eval"]');
    if (!btn) return;
    const attemptId = btn.getAttribute("data-attempt-id");
    if (attemptId) handleAdminRetryEvaluation(attemptId);
  });
  $("studentModalAttemptsWrap")?.addEventListener("click", (e) => {
    const btn = e.target.closest?.('[data-attempt-action="retry-eval"]');
    if (!btn) return;
    const attemptId = btn.getAttribute("data-attempt-id");
    if (attemptId) handleAdminRetryEvaluation(attemptId);
  });
  $("studentDetailModal")?.addEventListener("click", (e) => {
    if (e.target === $("studentDetailModal")) closeStudentDetailModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeStudentDetailModal();
      closeAllQuestionModals();
    }
  });
}

async function handleAuthenticatedAdminUser(user, seq) {
  let tokenResult = null;
  try {
    tokenResult = await user.getIdTokenResult(false);
    if (tokenResult?.claims?.admin !== true) {
      tokenResult = await user.getIdTokenResult(true);
    }
  } catch (err) {
    if (state.authEventSeq !== seq) return false;
    // Do not wipe a valid Firebase Auth session on transient network failure; only report claim check failure
    if (err?.code === "auth/network-request-failed") {
      showAdminGate("Network error while verifying administrator session. Please retry.");
      return false;
    }
    await signOut(auth).catch(() => { });
    showAdminGate(err?.message || "Unable to verify administrator claims.");
    return false;
  }

  if (state.authEventSeq !== seq) return false;

  if (tokenResult?.claims?.admin !== true) {
    await signOut(auth);
    showAdminGate("Access Denied: This account does not have administrator privileges (admin: true custom claim required).");
    return false;
  }

  state.adminUser = user;
  if ($("adminIdentityText")) {
    $("adminIdentityText").textContent = `Admin: ${user.email || user.uid}`;
  }
  $("adminGateSection")?.classList.add("rn-hidden");
  $("adminDashboardShell")?.classList.remove("rn-hidden");
  await loadAdminData();
  return true;
}

function resetAdminUnauthenticatedState() {
  state.adminUser = null;
  state.students = [];
  state.attempts = [];
  state.attemptsByUid = new Map();
  state.questions = [];
  state.questionKeysById = new Map();
  state.codingQuestions = [];
  state.codingQuestionKeysById = new Map();
  state.availableCompilers = [];
  state.selectedQuestionCourseId = null;
  state.attemptEvalStateById = new Map();
  state.bulkPreview = null;
  state.codingImportPreview = null;
  state.pendingDeleteQuestionId = null;
  state.pendingDeleteType = "mcq";
  closeStudentDetailModal();
  closeAllQuestionModals();
  resetEnquiriesState();
  showAdminGate("");
}

async function initAdminStudentsModule() {
  bindEvents();
  initEnquiriesAdmin({ db, requireAdminUser });

  if (typeof firebaseConfigMod.waitForAuthReady === "function") {
    await firebaseConfigMod.waitForAuthReady(auth);
  }

  onAuthStateChanged(auth, async (user) => {
    if (state.isAdminSigningIn) {
      return;
    }
    const seq = ++state.authEventSeq;
    if (!user) {
      if (state.authEventSeq === seq) {
        resetAdminUnauthenticatedState();
      }
      return;
    }
    await handleAuthenticatedAdminUser(user, seq);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdminStudentsModule);
} else {
  initAdminStudentsModule();
}
