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
import { auth, db } from "./firebase-config.js";
import { APPROVED_COURSES, ASSESSMENT_LEVELS, COLLECTIONS } from "./firestore-service.js";
import { requestAttemptEvaluation } from "./evaluator-client.js";

const QUESTION_KEYS_COLLECTION = "questionKeys";
const OPTION_LETTERS = ["A", "B", "C", "D"];
const MAX_QUESTIONS_PER_BATCH = 200;
const COURSE_BY_ID = new Map(APPROVED_COURSES.map((c) => [c.courseId, c]));
const COURSE_BY_TITLE_LOWER = new Map(APPROVED_COURSES.map((c) => [c.title.trim().toLowerCase(), c]));

const state = {
  adminUser: null,
  students: [],
  attempts: [],
  attemptsByUid: new Map(),
  questions: [],
  questionKeysById: new Map(),
  questionsActiveOnlyFallback: false,
  selectedQuestionCourseId: null,
  attemptEvalStateById: new Map(),
  bulkPreview: null,
  pendingDeleteQuestionId: null,
  isSavingQuestion: false,
  isBulkUploading: false,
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
  const maxScore = typeof attempt?.maxScore === "number" ? attempt.maxScore : totalQ;
  const answered = typeof attempt?.answeredCount === "number" ? attempt.answeredCount : "—";
  const unanswered = typeof attempt?.unansweredCount === "number" ? attempt.unansweredCount : "—";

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
      maxScoreText: maxScore > 0 ? String(maxScore) : "—",
      correctText: "Pending",
      incorrectText: "Pending",
      percentageText: "Pending",
      answeredText: String(answered),
      unansweredText: String(unanswered)
    };
  }

  const scoreVal = typeof attempt.score === "number" ? attempt.score : null;
  const scoreText = scoreVal !== null ? `${scoreVal}` : "Evaluated";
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
    totalQuestions: typeof d.totalQuestions === "number" ? d.totalQuestions : 0,
    answeredCount: typeof d.answeredCount === "number" ? d.answeredCount : 0,
    unansweredCount: typeof d.unansweredCount === "number" ? d.unansweredCount : 0,
    durationSeconds: typeof d.durationSeconds === "number" ? d.durationSeconds : null,
    startedAtIso: d.startedAtIso || null,
    submittedAt: d.submittedAt || null,
    score: typeof d.score === "number" ? d.score : null,
    maxScore: typeof d.maxScore === "number" ? d.maxScore : (typeof d.totalQuestions === "number" ? d.totalQuestions : 0),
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
          <td>${escapeHtml(m.scoreText)}</td>
          <td>${escapeHtml(m.maxScoreText)}</td>
          <td>${escapeHtml(m.percentageText)}</td>
          <td>${escapeHtml(m.correctText)}</td>
          <td>${escapeHtml(m.incorrectText)}</td>
          <td>${escapeHtml(m.unansweredText)}</td>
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
          <th>Score</th>
          <th>Max Marks</th>
          <th>Percentage</th>
          <th>Correct</th>
          <th>Incorrect</th>
          <th>Unanswered</th>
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
      "Score": m.scoreText,
      "Maximum Marks": m.maxScoreText,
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
  const isQuestionsTab = tabId === "questionsTab";
  const titles = {
    overviewTab: "Dashboard Summary",
    studentsTab: "Registered Students",
    attemptsTab: "Assessment History",
    coursesTab: "Course Breakdown",
    questionsTab: "Question Management"
  };
  const subtitles = {
    overviewTab: "Manage registered students and monitor Basic, Intermediate & Advanced performance",
    studentsTab: "View registered student profiles and level-wise summaries",
    attemptsTab: "Monitor assessment submissions and evaluation status",
    coursesTab: "Track enrollment and assessment volume across all 21 courses",
    questionsTab: "Manage MCQs in questions, answer keys in questionKeys, and 21-course coverage"
  };

  document.querySelectorAll(".rn-tab-section").forEach((sec) => {
    sec.classList.toggle("rn-hidden", sec.id !== tabId);
  });
  document.querySelectorAll(".rn-nav-btn[data-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-tab") === tabId);
  });

  $("studentKpiSection")?.classList.toggle("rn-hidden", isQuestionsTab);
  $("studentFiltersSection")?.classList.toggle("rn-hidden", isQuestionsTab);
  $("exportExcelBtn")?.classList.toggle("rn-hidden", isQuestionsTab);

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
        correctIndex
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
  return {
    questionId,
    courseId: validData.courseId,
    level: validData.level,
    correctIndex: validData.correctIndex,
    marks: validData.marks,
    updatedAt: serverTimestamp()
  };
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

function computeCourseQuestionStats(courseId = null) {
  const list = courseId ? state.questions.filter((q) => q.courseId === courseId) : state.questions;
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

  $("qSelectedCourseBar")?.classList.toggle("rn-hidden", !selectedCourse);
  $("qCoursesCardsSection")?.classList.toggle("rn-hidden", Boolean(selectedCourse));
  $("qCourseCoverageSection")?.classList.toggle("rn-hidden", Boolean(selectedCourse));

  if (selectedCourse) {
    if ($("qBreadcrumbCourseName")) $("qBreadcrumbCourseName").textContent = selectedCourse.title;
    if ($("qBankHeading")) $("qBankHeading").textContent = `${selectedCourse.title} — Question Bank`;
    if ($("qBankSubheading")) {
      $("qBankSubheading").textContent =
        `Showing questions, counts, and filters exclusively for ${selectedCourse.title}.`;
    }
    if ($("qCourseFilter")) {
      $("qCourseFilter").value = selectedCourse.courseId;
      $("qCourseFilter").disabled = true;
    }
  } else {
    if ($("qBankHeading")) $("qBankHeading").textContent = "Question Bank & Filters";
    if ($("qBankSubheading")) {
      $("qBankSubheading").innerHTML =
        "Manage MCQs across all 21 courses and Basic (15), Intermediate (15), and Advanced (20) levels. Answer keys are stored separately in <code>questionKeys</code>.";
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

  return state.questions.filter((q) => {
    if (search && !q.questionText.toLowerCase().includes(search)) return false;
    if (courseFilter && q.courseId !== courseFilter) return false;
    if (levelFilter && q.level !== levelFilter) return false;
    if (statusFilter === "active" && !q.isActive) return false;
    if (statusFilter === "inactive" && q.isActive) return false;
    return true;
  });
}

function renderFilteredQuestions() {
  const filtered = getFilteredQuestions();
  const selectedCourse = state.selectedQuestionCourseId ? COURSE_BY_ID.get(state.selectedQuestionCourseId) : null;
  const scopedTotal = selectedCourse
    ? state.questions.filter((q) => q.courseId === selectedCourse.courseId).length
    : state.questions.length;

  if ($("qFilterSummaryText")) {
    $("qFilterSummaryText").textContent = selectedCourse
      ? `Showing ${filtered.length} of ${scopedTotal} questions for ${selectedCourse.title}.`
      : `Showing ${filtered.length} of ${state.questions.length} loaded questions.`;
  }

  const wrap = $("questionsTableWrap");
  if (!wrap) return;

  if (!filtered.length) {
    if (selectedCourse && scopedTotal === 0) {
      wrap.innerHTML = '<div class="rn-empty-state">No questions added for this course yet.</div>';
    } else if (selectedCourse) {
      wrap.innerHTML = `<div class="rn-empty-state">No questions match the current filters for ${escapeHtml(selectedCourse.title)}.</div>`;
    } else {
      wrap.innerHTML =
        '<div class="rn-empty-state">No questions match the current filters, or no questions have been added yet. Use <strong>Add Question</strong> or <strong>Bulk Upload</strong> to create questions.</div>';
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
      const snippet = q.questionText.length > 110 ? `${q.questionText.slice(0, 110)}...` : q.questionText;

      return `
        <tr>
          <td><strong>#${q.questionNumber}</strong></td>
          <td>${escapeHtml(q.courseTitle)}</td>
          <td><span class="rn-badge rn-badge-neutral">${escapeHtml(levelLabel)}</span></td>
          <td class="rn-q-preview-cell">${escapeHtml(snippet)}</td>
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
          <th>Question</th>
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

  const countsByCourse = new Map(
    APPROVED_COURSES.map((c) => [c.courseId, { basic: 0, intermediate: 0, advanced: 0, inactive: 0 }])
  );

  state.questions.forEach((q) => {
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

  const reqBasic = ASSESSMENT_LEVELS.basic.questionCount;
  const reqInt = ASSESSMENT_LEVELS.intermediate.questionCount;
  const reqAdv = ASSESSMENT_LEVELS.advanced.questionCount;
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
    if ($("qStatus")) $("qStatus").value = existing.isActive ? "true" : "false";
  } else {
    $("questionEditorForm")?.reset();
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

function openQuestionViewModal(questionId) {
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
    `;
  }

  $("questionViewModal")?.classList.remove("rn-hidden");
}

function closeQuestionViewModal() {
  $("questionViewModal")?.classList.add("rn-hidden");
}

async function toggleQuestionStatus(questionId, forcedNextState = null) {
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
  const q = state.questions.find((item) => item.id === questionId);
  if (!q) return;

  state.pendingDeleteQuestionId = questionId;
  showError($("questionDeleteError"), "");

  const historicalRefs = state.attempts.filter(
    (a) => Array.isArray(a.questionIds) && a.questionIds.includes(questionId)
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
    $("questionDeleteSummary").textContent =
      `Are you sure you want to delete Question #${q.questionNumber} (${q.courseTitle} · ${ASSESSMENT_LEVELS[q.level]?.label || q.level})?`;
  }

  $("questionDeleteModal")?.classList.remove("rn-hidden");
}

function closeQuestionDeleteModal() {
  $("questionDeleteModal")?.classList.add("rn-hidden");
  state.pendingDeleteQuestionId = null;
  showError($("questionDeleteError"), "");
}

async function confirmQuestionDeletion() {
  const questionId = state.pendingDeleteQuestionId;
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
    batch.delete(doc(db, COLLECTIONS.questions, questionId));
    batch.delete(doc(db, QUESTION_KEYS_COLLECTION, questionId));
    await batch.commit();

    closeQuestionDeleteModal();
    await loadQuestionsData();
    showInfo($("dashboardInfoBanner"), "Question and corresponding answer key deleted permanently.");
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

function closeAllQuestionModals() {
  closeQuestionEditorModal();
  closeQuestionViewModal();
  closeQuestionDeleteModal();
  if (!state.isBulkUploading) closeBulkUploadModal();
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

    try {
      await signInWithEmailAndPassword(auth, email, password);
      $("adminLoginForm")?.reset();
    } catch (err) {
      showError(
        $("adminGateError"),
        err?.code === "auth/invalid-credential" || err?.code === "auth/wrong-password" || err?.code === "auth/user-not-found"
          ? "Invalid administrator email or password."
          : err?.message || "Administrator sign-in failed."
      );
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-right-to-bracket" aria-hidden="true"></i> Sign In as Administrator';
      }
    }
  });

  $("adminLogoutBtn")?.addEventListener("click", async () => {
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

  $("openAddQuestionBtn")?.addEventListener("click", () => openQuestionEditorModal(null));
  $("downloadQuestionTemplateBtn")?.addEventListener("click", downloadQuestionTemplate);
  $("openBulkUploadBtn")?.addEventListener("click", openBulkUploadModal);

  $("questionsTableWrap")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-q-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-q-action");
    const qid = btn.getAttribute("data-qid");
    if (!qid) return;
    if (action === "view") openQuestionViewModal(qid);
    else if (action === "edit") openQuestionEditorModal(qid);
    else if (action === "toggle") toggleQuestionStatus(qid);
    else if (action === "delete") openQuestionDeleteModal(qid);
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
    closeQuestionDeleteModal();
    if (qid) await toggleQuestionStatus(qid, false);
  });
  $("questionDeleteModal")?.addEventListener("click", (e) => {
    if (e.target === $("questionDeleteModal")) closeQuestionDeleteModal();
  });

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

function initAdminStudentsModule() {
  bindEvents();

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      state.adminUser = null;
      state.students = [];
      state.attempts = [];
      state.attemptsByUid = new Map();
      state.questions = [];
      state.questionKeysById = new Map();
      state.selectedQuestionCourseId = null;
      state.attemptEvalStateById = new Map();
      state.bulkPreview = null;
      state.pendingDeleteQuestionId = null;
      closeStudentDetailModal();
      closeAllQuestionModals();
      showAdminGate("");
      return;
    }

    try {
      // Force refresh token claims to verify `admin: true` before reading any Firestore data
      const tokenResult = await user.getIdTokenResult(true);
      if (tokenResult?.claims?.admin !== true) {
        await signOut(auth);
        showAdminGate("Access Denied: This account does not have administrator privileges (admin: true custom claim required).");
        return;
      }

      state.adminUser = user;
      if ($("adminIdentityText")) {
        $("adminIdentityText").textContent = `Admin: ${user.email || user.uid}`;
      }
      $("adminGateSection")?.classList.add("rn-hidden");
      $("adminDashboardShell")?.classList.remove("rn-hidden");
      await loadAdminData();
    } catch (err) {
      await signOut(auth).catch(() => { });
      showAdminGate(err?.message || "Unable to verify administrator claims.");
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdminStudentsModule);
} else {
  initAdminStudentsModule();
}
