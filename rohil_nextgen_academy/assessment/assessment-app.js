import {
  registerStudent,
  loginStudent,
  resetStudentPassword,
  logoutStudent,
  subscribeToAuthState,
  waitForStudentAuthReady,
  formatFirebaseError,
  validateRegistrationInput,
  validateRegistrationField
} from "./auth-service.js";
import {
  APPROVED_COURSES,
  ASSESSMENT_LEVELS,
  isMcqOnlyCourse,
  getStudentProfile,
  getCoursesWithMetadata,
  getAssessmentQuestions,
  getCodingQuestions,
  submitAssessmentAttempt,
  getStudentAttempts,
  subscribeToAttemptResult
} from "./firestore-service.js";
import { requestAttemptEvaluation, fetchAttemptReview } from "./evaluator-client.js";
import { createCodingWorkspaceController } from "./coding-workspace.js";

const QUESTION_DURATION_SECONDS = 60;

const state = {
  user: null,
  profile: null,
  courses: APPROVED_COURSES.filter((c) => c.isActive !== false),
  selectedCourseId: APPROVED_COURSES[0].courseId,
  selectedLevel: "basic",
  attempts: [],
  questions: [],
  codingQuestions: [],
  activeAttemptId: null,
  submittedAttemptSnapshot: null,
  codingController: null,
  currentQuestionIndex: 0,
  answers: {},
  questionTimers: {},
  secondsLeft: QUESTION_DURATION_SECONDS,
  timerIntervalId: null,
  quizStartedAtIso: null,
  quizStartedEpochMs: 0,
  lastResult: null,
  reviewData: null,
  reviewFilter: "all",
  reviewActiveItemKey: null,
  attemptUnsubscribe: null,
  attemptEvalState: "idle",
  attemptEvalError: "",
  isRegistering: false,
  isLoggingIn: false,
  authEventSeq: 0,
  isSubmitModalOpen: false,
  isExitModalOpen: false,
  isSubmitting: false,
  pendingAutoSubmitted: false,
  activeView: "authLoadingSection"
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

function getActiveCourses() {
  return state.courses.filter((c) => c.isActive !== false);
}

function getRegisteredCourse() {
  const registeredCourseId = state.profile?.courseId || "";
  if (!registeredCourseId) return null;
  return getActiveCourses().find((c) => c.courseId === registeredCourseId) || null;
}

function saveCurrentQuestionTimer() {
  if (state.questions.length > 0 && state.currentQuestionIndex >= 0) {
    state.questionTimers[state.currentQuestionIndex] = Math.max(0, state.secondsLeft);
  }
}

function stopQuestionTimer() {
  if (state.timerIntervalId) {
    clearInterval(state.timerIntervalId);
    state.timerIntervalId = null;
  }
}

function stopAttemptListener() {
  if (typeof state.attemptUnsubscribe === "function") {
    state.attemptUnsubscribe();
    state.attemptUnsubscribe = null;
  }
}

function formatDurationLabel(seconds) {
  const safe = typeof seconds === "number" && Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function isAttemptEvaluated(attempt) {
  const status = String(attempt?.status || "").trim().toLowerCase();
  return status === "evaluated" || (typeof attempt?.score === "number" && Number.isFinite(attempt.score));
}

function isCombinedAttempt(attempt) {
  if (!attempt || isMcqOnlyCourse(attempt.courseId)) return false;
  if (attempt.assessmentFormat === "mcq") return false;
  return (
    attempt.assessmentFormat === "combined" ||
    (Array.isArray(attempt.codingQuestionIds) && attempt.codingQuestionIds.length > 0) ||
    (typeof attempt.codingMaxScore === "number" && attempt.codingMaxScore > 0)
  );
}

function showBanner(el, type, message) {
  if (!el) return;
  if (!message) {
    el.className = "rn-alert rn-hidden";
    el.innerHTML = "";
    return;
  }
  const icon =
    type === "error"
      ? "fa-circle-exclamation"
      : type === "success"
        ? "fa-circle-check"
        : type === "warning"
          ? "fa-triangle-exclamation"
          : "fa-circle-info";
  el.className = `rn-alert rn-alert-${type}`;
  el.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i><div>${escapeHtml(message)}</div>`;
}

function hideRetryBar() {
  $("quizRetryBar")?.classList.add("rn-hidden");
  $("finalSubmitRetryBar")?.classList.add("rn-hidden");
}

function showRetryBar(message) {
  const bar = $("quizRetryBar");
  const textEl = $("quizRetryText");
  if (textEl && message) textEl.textContent = message;
  if (bar) bar.classList.remove("rn-hidden");

  const finalBar = $("finalSubmitRetryBar");
  const finalTextEl = $("finalSubmitRetryText");
  if (finalTextEl && message) finalTextEl.textContent = message;
  if (finalBar && state.codingQuestions.length > 0) finalBar.classList.remove("rn-hidden");
}

function updateFinalSubmitSummary() {
  const summaryEl = $("finalAssessmentSummary");
  if (!summaryEl) return;
  const totalMcq = state.questions.length;
  const answeredMcq = Object.keys(state.answers).length;
  const totalCoding = state.codingQuestions.length;
  const preparedCoding = state.codingController?.getPreparedCount?.() ?? 0;
  summaryEl.textContent = totalCoding > 0
    ? `MCQ Progress: ${answeredMcq} / ${totalMcq} Answered · Coding Progress: ${preparedCoding} / ${totalCoding} Ready for Evaluation.`
    : `MCQ Progress: ${answeredMcq} / ${totalMcq} Answered.`;
}

function setActiveSection(sectionId) {
  state.activeView = sectionId;
  const showCombinedAssessment = sectionId === "quizSection" || sectionId === "codingSection";
  ["authLoadingSection", "authSection", "dashboardSection", "quizSection", "codingSection", "resultSection", "reviewSection"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    if (showCombinedAssessment && id === "quizSection") {
      el.classList.toggle("rn-hidden", state.questions.length === 0);
    } else if (showCombinedAssessment && id === "codingSection") {
      el.classList.toggle("rn-hidden", state.codingQuestions.length === 0);
    } else {
      el.classList.toggle("rn-hidden", id !== sectionId);
    }
  });
}

const REG_FIELD_UI = Object.freeze({
  fullName: { inputId: "regFullName", errorId: "regFullNameError" },
  email: { inputId: "regEmail", errorId: "regEmailError" },
  password: { inputId: "regPassword", errorId: "regPasswordError" },
  confirmPassword: { inputId: "regConfirmPassword", errorId: "regConfirmPasswordError" },
  phone: { inputId: "regPhone", errorId: "regPhoneError" },
  alternatePhone: { inputId: "regAltPhone", errorId: "regAltPhoneError" },
  courseId: { inputId: "regCourse", errorId: "regCourseError" }
});

function getRegistrationFormValues() {
  return {
    fullName: $("regFullName")?.value || "",
    email: $("regEmail")?.value || "",
    password: $("regPassword")?.value || "",
    confirmPassword: $("regConfirmPassword")?.value || "",
    phone: $("regPhone")?.value || "",
    alternatePhone: $("regAltPhone")?.value || "",
    courseId: $("regCourse")?.value || ""
  };
}

function setRegistrationFieldError(fieldKey, message) {
  const cfg = REG_FIELD_UI[fieldKey];
  if (!cfg) return;
  const inputEl = $(cfg.inputId);
  const errorEl = $(cfg.errorId);
  const hasError = Boolean(message);

  if (errorEl) {
    errorEl.textContent = message || "";
    errorEl.classList.toggle("rn-hidden", !hasError);
  }
  if (inputEl) {
    inputEl.classList.toggle("rn-input-error", hasError);
    if (hasError) {
      inputEl.setAttribute("aria-invalid", "true");
    } else {
      inputEl.removeAttribute("aria-invalid");
    }
  }
  if (fieldKey === "confirmPassword") {
    const hint = $("passwordMatchHint");
    if (hint) hint.classList.toggle("rn-hidden", hasError);
  }
}

function clearAllRegistrationErrors() {
  Object.keys(REG_FIELD_UI).forEach((key) => setRegistrationFieldError(key, ""));
  showBanner($("registerGeneralError"), null, "");
}

function renderRegistrationFieldErrors(fieldErrors) {
  let firstInvalidInput = null;
  Object.keys(REG_FIELD_UI).forEach((key) => {
    const msg = fieldErrors?.[key] || "";
    setRegistrationFieldError(key, msg);
    if (msg && !firstInvalidInput) {
      firstInvalidInput = $(REG_FIELD_UI[key].inputId);
    }
  });
  if (firstInvalidInput && typeof firstInvalidInput.focus === "function") {
    firstInvalidInput.focus();
  }
}

function switchAuthPanel(panelName) {
  const loginPanel = $("loginPanel");
  const registerPanel = $("registerPanel");
  const forgotPanel = $("forgotPanel");
  const tabLogin = $("tabLoginBtn");
  const tabRegister = $("tabRegisterBtn");

  showBanner($("authFeedback"), null, "");
  showBanner($("registerGeneralError"), null, "");

  if (loginPanel) loginPanel.classList.toggle("rn-hidden", panelName !== "login");
  if (registerPanel) registerPanel.classList.toggle("rn-hidden", panelName !== "register");
  if (forgotPanel) forgotPanel.classList.toggle("rn-hidden", panelName !== "forgot");

  if (tabLogin) tabLogin.classList.toggle("active", panelName === "login" || panelName === "forgot");
  if (tabRegister) tabRegister.classList.toggle("active", panelName === "register");
}

function populateCourseDropdown() {
  const select = $("regCourse");
  if (!select) return;
  const activeCourses = getActiveCourses();
  const optionsHtml = [`<option value="">-- Select Your Approved Course  --</option>`];
  activeCourses.forEach((c) => {
    optionsHtml.push(`<option value="${escapeHtml(c.courseId)}">${escapeHtml(c.title)} (${escapeHtml(c.category)})</option>`);
  });
  select.innerHTML = optionsHtml.join("");
}

function updatePasswordMatchHint() {
  const pwd = $("regPassword")?.value || "";
  const confirm = $("regConfirmPassword")?.value || "";
  const hint = $("passwordMatchHint");
  const confirmErr = $("regConfirmPasswordError");
  if (!hint) return;
  if (confirmErr && !confirmErr.classList.contains("rn-hidden")) {
    hint.classList.add("rn-hidden");
    return;
  }
  hint.classList.remove("rn-hidden");
  if (!confirm) {
    hint.textContent = "Minimum 6 characters required.";
    hint.className = "rn-field-hint";
    return;
  }
  if (pwd === confirm) {
    hint.textContent = "Passwords match.";
    hint.className = "rn-field-hint match-ok";
  } else {
    hint.textContent = "Passwords do not match.";
    hint.className = "rn-field-hint match-err";
  }
}

function bindPasswordToggles() {
  document.querySelectorAll(".rn-toggle-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = $(targetId);
      if (!input) return;
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
      const icon = btn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-eye", !isPassword);
        icon.classList.toggle("fa-eye-slash", isPassword);
      }
    });
  });
}

function renderStudentHeader() {
  const nameEl = $("studentNameHeading");
  const pillsEl = $("studentPills");
  if (!state.user) return;

  const fullName = state.profile?.fullName || state.user.displayName || "Student";
  const email = state.profile?.email || state.user.email || "";
  const courseTitle = state.profile?.courseTitle || "Not specified";
  const phone = state.profile?.phone || "";

  if (nameEl) nameEl.textContent = `Welcome, ${fullName}`;
  if (pillsEl) {
    const pills = [
      `<span class="rn-pill rn-pill-accent"><i class="fas fa-graduation-cap" aria-hidden="true"></i> ${escapeHtml(courseTitle)}</span>`,
      `<span class="rn-pill"><i class="fas fa-envelope" aria-hidden="true"></i> ${escapeHtml(email)}</span>`
    ];
    if (phone) {
      pills.push(`<span class="rn-pill"><i class="fas fa-phone" aria-hidden="true"></i> ${escapeHtml(phone)}</span>`);
    }
    pillsEl.innerHTML = pills.join("");
  }
}

function renderCourseSelectionGrid() {
  const grid = $("coursesGrid");
  if (!grid) return;

  const registeredCourse = getRegisteredCourse();
  state.selectedCourseId = registeredCourse ? registeredCourse.courseId : "";

  if (!registeredCourse) {
    grid.innerHTML = `
      <div class="rn-course-card" aria-disabled="true">
        <div class="rn-course-card-top">
          <span class="rn-course-cat">Course Access Restricted</span>
        </div>
        <div class="rn-course-title">No active registered course found</div>
        <div class="rn-course-specs">Assessments are restricted to the single course chosen during registration.</div>
      </div>
    `;
    return;
  }

  const specsText = isMcqOnlyCourse(registeredCourse.courseId)
    ? "Basic (15 MCQ) · Intermediate (15 MCQ) · Advanced (20 MCQ)"
    : "Basic (15) · Intermediate (15) · Advanced (20)";

  grid.innerHTML = `
    <div class="rn-course-card selected" data-course-id="${escapeHtml(registeredCourse.courseId)}">
      <div class="rn-course-card-top">
        <span class="rn-course-cat">${escapeHtml(registeredCourse.category)}</span>
        <span class="rn-enrolled-tag">Registered Course</span>
      </div>
      <div class="rn-course-title">${escapeHtml(registeredCourse.title)}</div>
      <div class="rn-course-specs">${specsText}</div>
    </div>
  `;
}

function renderLevelCards() {
  const container = $("levelsGrid");
  if (!container) return;

  const mcqOnly = isMcqOnlyCourse(getRegisteredCourse()?.courseId);

  container.innerHTML = Object.values(ASSESSMENT_LEVELS)
    .map((lvl) => {
      const isSelected = state.selectedLevel === lvl.id;
      const countText = mcqOnly
        ? `${lvl.questionCount} MCQ`
        : `${lvl.questionCount} MCQ + ${lvl.codingQuestionCount || 3} Coding`;
      const descText = mcqOnly
        ? lvl.description.replace(/\s*\([^)]*Coding\)\.?/i, ` (${lvl.questionCount} MCQ Only).`)
        : lvl.description;
      return `
        <button type="button" class="rn-level-card${isSelected ? " selected" : ""}" data-level-id="${escapeHtml(lvl.id)}">
          <div class="rn-level-name">${escapeHtml(lvl.label)}</div>
          <div class="rn-level-count">${escapeHtml(countText)}</div>
          <div class="rn-level-desc">${escapeHtml(descText)}</div>
        </button>
      `;
    })
    .join("");

  container.querySelectorAll(".rn-level-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedLevel = card.getAttribute("data-level-id");
      renderLevelCards();
      updateSelectedAssessmentSummary();
      showBanner($("dashboardNotice"), null, "");
    });
  });
}

function updateSelectedAssessmentSummary() {
  const course = getRegisteredCourse();
  const level = ASSESSMENT_LEVELS[state.selectedLevel] || ASSESSMENT_LEVELS.basic;
  const labelEl = $("selectedAssessmentLabel");
  if (labelEl) {
    if (!course) {
      labelEl.textContent = "No active registered course available";
      return;
    }
    const formatText = isMcqOnlyCourse(course.courseId)
      ? `${level.questionCount} MCQ Only`
      : `${level.questionCount} MCQ + ${level.codingQuestionCount || 3} Coding`;
    labelEl.textContent = `${course.title} — ${level.label} (${formatText})`;
  }
}

function renderAttemptsHistory() {
  const body = $("attemptsTableBody");
  const emptyEl = $("attemptsEmptyState");
  const tableWrap = $("attemptsTableWrap");
  if (!body || !emptyEl || !tableWrap) return;

  if (!state.attempts.length) {
    emptyEl.classList.remove("rn-hidden");
    tableWrap.classList.add("rn-hidden");
    body.innerHTML = "";
    return;
  }

  emptyEl.classList.add("rn-hidden");
  tableWrap.classList.remove("rn-hidden");

  body.innerHTML = state.attempts
    .map((attempt) => {
      const dateStr = attempt.submittedAt?.seconds
        ? new Date(attempt.submittedAt.seconds * 1000).toLocaleString()
        : attempt.startedAtIso
          ? new Date(attempt.startedAtIso).toLocaleString()
          : "Just now";
      const evaluated = isAttemptEvaluated(attempt);
      const isCombined = isCombinedAttempt(attempt);
      const formatLabel = isCombined ? "MCQ + Coding" : "MCQ-Only";
      const maxScore = typeof attempt.maxScore === "number" ? attempt.maxScore : (attempt.totalQuestions ?? 0);
      const combinedScoreText = evaluated && typeof attempt.score === "number" ? `${attempt.score} / ${maxScore}` : "Pending";
      const mcqText = evaluated
        ? isCombined && typeof attempt.mcqScore === "number"
          ? `${attempt.mcqScore} / ${attempt.mcqMaxScore ?? attempt.totalQuestions ?? 0}`
          : `${attempt.score ?? 0} / ${attempt.maxScore ?? attempt.totalQuestions ?? 0}`
        : "Pending";
      const codingText = isCombined
        ? typeof attempt.codingScore === "number"
          ? `${attempt.codingScore} / ${attempt.codingMaxScore ?? 30}`
          : evaluated
            ? `0 / ${attempt.codingMaxScore ?? 30}`
            : "Pending"
        : "—";
      const pctVal =
        typeof attempt.percentage === "number"
          ? attempt.percentage
          : evaluated && maxScore > 0 && typeof attempt.score === "number"
            ? Math.round((attempt.score / maxScore) * 10000) / 100
            : null;
      const pctText = evaluated && pctVal !== null ? `${Math.round(pctVal * 100) / 100}%` : "Pending";
      const statusBadge = evaluated
        ? '<span class="rn-status-badge evaluated">Evaluated</span>'
        : '<span class="rn-status-badge pending">Pending Evaluation</span>';

      const attemptId = String(attempt.attemptId || attempt.id || "").trim();
      const reviewBtnHtml = evaluated && attemptId
        ? `<button type="button" class="rn-btn rn-btn-secondary rn-btn-sm" data-review-attempt-id="${escapeHtml(attemptId)}">Review</button>`
        : '<span class="rn-field-hint">—</span>';

      return `
        <tr>
          <td>${escapeHtml(attempt.courseTitle || attempt.courseId)}</td>
          <td>${escapeHtml(ASSESSMENT_LEVELS[attempt.level]?.label || attempt.level)}<span class="rn-field-hint" style="display:block;font-size:0.75rem;">${formatLabel}</span></td>
          <td>${escapeHtml(mcqText)}</td>
          <td>${escapeHtml(codingText)}</td>
          <td>${escapeHtml(combinedScoreText)}</td>
          <td>${escapeHtml(pctText)}</td>
          <td>${statusBadge}</td>
          <td>${escapeHtml(dateStr)}</td>
          <td>${reviewBtnHtml}</td>
        </tr>
      `;
    })
    .join("");
}

function updateTimerDisplay() {
  const timerBox = $("quizTimerBox");
  const timerValue = $("quizTimerValue");
  const timerHint = $("quizTimerHint");
  if (timerValue) timerValue.textContent = `${state.secondsLeft}s`;
  if (timerBox) timerBox.classList.toggle("urgent", state.secondsLeft <= 10);
  if (timerHint) timerHint.classList.toggle("rn-hidden", state.secondsLeft > 0);
}

function startQuestionTimer(secondsToUse) {
  stopQuestionTimer();

  const targetSeconds =
    typeof secondsToUse === "number"
      ? secondsToUse
      : (state.questionTimers[state.currentQuestionIndex] ?? QUESTION_DURATION_SECONDS);

  state.secondsLeft = Math.max(0, targetSeconds);
  state.questionTimers[state.currentQuestionIndex] = state.secondsLeft;
  updateTimerDisplay();

  if (state.secondsLeft <= 0 || state.isSubmitModalOpen || state.isExitModalOpen || state.isSubmitting) {
    return;
  }

  state.timerIntervalId = setInterval(() => {
    if (state.isSubmitModalOpen || state.isExitModalOpen || state.isSubmitting) {
      return;
    }

    state.secondsLeft = Math.max(0, state.secondsLeft - 1);
    state.questionTimers[state.currentQuestionIndex] = state.secondsLeft;
    updateTimerDisplay();

    if (state.secondsLeft <= 0) {
      stopQuestionTimer();
      if (state.currentQuestionIndex < state.questions.length - 1) {
        state.currentQuestionIndex += 1;
        renderActiveQuestion();
      } else if (state.codingQuestions.length === 0) {
        finalizeAndSubmitAssessment(true);
      } else {
        // Combined assessment: lock last MCQ when its timer ends without aborting in-progress coding questions
        renderActiveQuestion();
        showBanner(
          $("quizErrorBanner"),
          "info",
          "MCQ time expired. Your MCQ answers remain saved — finish your Coding Questions below and click Submit Assessment."
        );
      }
    }
  }, 1000);
}

function navigateToQuestion(targetIndex) {
  if (targetIndex < 0 || targetIndex >= state.questions.length) return;
  saveCurrentQuestionTimer();
  stopQuestionTimer();
  state.currentQuestionIndex = targetIndex;
  renderActiveQuestion();
}

function renderActiveQuestion() {
  const total = state.questions.length;
  const idx = state.currentQuestionIndex;
  const question = state.questions[idx];
  if (!question) return;

  const course = state.courses.find((c) => c.courseId === state.selectedCourseId);
  const level = ASSESSMENT_LEVELS[state.selectedLevel];
  const remainingForQuestion =
    state.questionTimers[idx] !== undefined ? state.questionTimers[idx] : QUESTION_DURATION_SECONDS;
  const isExpired = remainingForQuestion <= 0;

  if ($("quizCourseTitle")) $("quizCourseTitle").textContent = course ? course.title : state.selectedCourseId;
  if ($("quizLevelBadge")) $("quizLevelBadge").textContent = level ? level.label : state.selectedLevel;
  if ($("quizProgressText")) $("quizProgressText").textContent = `Question ${idx + 1} of ${total}`;
  if ($("quizAnsweredText")) {
    const answeredCount = Object.keys(state.answers).length;
    $("quizAnsweredText").textContent = `${answeredCount} / ${total} Answered`;
  }
  if ($("quizProgressFill")) {
    $("quizProgressFill").style.width = `${Math.round(((idx + 1) / total) * 100)}%`;
  }

  if ($("quizQuestionStem")) {
    $("quizQuestionStem").textContent = `${idx + 1}. ${question.questionText}`;
  }

  const optionsContainer = $("quizOptionsList");
  const letters = ["A", "B", "C", "D"];
  const selectedOpt = state.answers[question.id];

  if (optionsContainer) {
    optionsContainer.innerHTML = question.options
      .map((optText, optIndex) => {
        const isSelected = selectedOpt === optIndex;
        return `
          <button type="button" class="rn-option-btn${isSelected ? " selected" : ""}" data-opt-index="${optIndex}"${isExpired ? " disabled" : ""}>
            <span class="rn-option-letter">${letters[optIndex]}</span>
            <span>${escapeHtml(optText)}</span>
          </button>
        `;
      })
      .join("");

    optionsContainer.querySelectorAll(".rn-option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.secondsLeft <= 0 || state.isSubmitting) return;
        const chosen = Number(btn.getAttribute("data-opt-index"));
        state.answers[question.id] = chosen;
        renderOptionsAndPaletteOnly();
      });
    });
  }

  renderQuestionPalette();

  const prevBtn = $("prevQuestionBtn");
  const nextBtn = $("nextQuestionBtn");
  const openSubmitBtn = $("openSubmitModalBtn");

  if (prevBtn) prevBtn.disabled = idx === 0;
  if (nextBtn) nextBtn.classList.toggle("rn-hidden", idx === total - 1);
  if (openSubmitBtn) openSubmitBtn.textContent = idx === total - 1 ? "Review & Submit" : "Finish Early & Submit";

  startQuestionTimer(remainingForQuestion);
}

function renderOptionsAndPaletteOnly() {
  const question = state.questions[state.currentQuestionIndex];
  if (!question) return;
  const selectedOpt = state.answers[question.id];
  document.querySelectorAll("#quizOptionsList .rn-option-btn").forEach((btn) => {
    const idx = Number(btn.getAttribute("data-opt-index"));
    btn.classList.toggle("selected", selectedOpt === idx);
  });
  if ($("quizAnsweredText")) {
    $("quizAnsweredText").textContent = `${Object.keys(state.answers).length} / ${state.questions.length} Answered`;
  }
  renderQuestionPalette();
  updateFinalSubmitSummary();
}

function renderQuestionPalette() {
  const paletteEl = $("quizPalette");
  if (!paletteEl) return;

  paletteEl.innerHTML = state.questions
    .map((q, idx) => {
      const isCurrent = idx === state.currentQuestionIndex;
      const isAnswered = state.answers[q.id] !== undefined;
      const isExpired = (state.questionTimers[idx] ?? QUESTION_DURATION_SECONDS) <= 0;
      const cls = isCurrent ? "current" : isAnswered ? "answered" : isExpired ? "expired" : "";
      return `<button type="button" class="rn-palette-dot ${cls}" data-q-index="${idx}" aria-label="Go to question ${idx + 1}">${idx + 1}</button>`;
    })
    .join("");

  paletteEl.querySelectorAll(".rn-palette-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetIndex = Number(dot.getAttribute("data-q-index"));
      navigateToQuestion(targetIndex);
    });
  });
}

function openSubmitConfirmation() {
  const modal = $("submitConfirmModal");
  const textEl = $("submitConfirmSummary");
  if (!modal || !textEl) return;

  saveCurrentQuestionTimer();
  stopQuestionTimer();
  state.isSubmitModalOpen = true;

  const total = state.questions.length;
  const answered = Object.keys(state.answers).length;
  const unanswered = Math.max(0, total - answered);
  const codingTotal = state.codingQuestions.length;
  const codingPrepared = state.codingController?.getPreparedCount?.() ?? 0;
  textEl.textContent = codingTotal > 0
    ? `MCQ: ${answered} of ${total} answered (${unanswered} unanswered) · Coding: ${codingPrepared} of ${codingTotal} ready with code. Confirm to submit both MCQ and Coding responses together.`
    : `You have answered ${answered} of ${total} questions (${unanswered} unanswered). Once submitted, your responses will be recorded and cannot be edited.`;
  const confirmBtn = $("confirmSubmitBtn");
  if (confirmBtn) {
    confirmBtn.textContent = "Confirm & Submit";
  }
  modal.classList.remove("rn-hidden");
}

function closeSubmitConfirmation(resumeTimer = true) {
  const modal = $("submitConfirmModal");
  if (modal) modal.classList.add("rn-hidden");
  state.isSubmitModalOpen = false;

  if (
    resumeTimer &&
    state.activeView === "quizSection" &&
    !state.isSubmitting &&
    !state.isExitModalOpen &&
    state.secondsLeft > 0
  ) {
    startQuestionTimer(state.secondsLeft);
  }
}

function openExitConfirmation() {
  const modal = $("exitConfirmModal");
  if (!modal) return;
  saveCurrentQuestionTimer();
  stopQuestionTimer();
  state.isExitModalOpen = true;
  modal.classList.remove("rn-hidden");
}

function closeExitConfirmation(resumeTimer = true) {
  const modal = $("exitConfirmModal");
  if (modal) modal.classList.add("rn-hidden");
  state.isExitModalOpen = false;

  if (
    resumeTimer &&
    state.activeView === "quizSection" &&
    !state.isSubmitting &&
    !state.isSubmitModalOpen &&
    state.secondsLeft > 0
  ) {
    startQuestionTimer(state.secondsLeft);
  }
}

function confirmExitAssessment() {
  closeExitConfirmation(false);
  closeSubmitConfirmation(false);
  stopQuestionTimer();
  hideRetryBar();
  showBanner($("quizErrorBanner"), null, "");
  showBanner($("finalSubmitErrorBanner"), null, "");
  state.codingController?.cleanup();
  state.questions = [];
  state.codingQuestions = [];
  state.activeAttemptId = null;
  state.submittedAttemptSnapshot = null;
  state.answers = {};
  state.questionTimers = {};
  state.currentQuestionIndex = 0;
  setActiveSection("dashboardSection");
}

async function triggerWorkerEvaluationForResult(attemptId) {
  if (!attemptId || !state.user || state.lastResult?.attemptId !== attemptId) return;
  if (isAttemptEvaluated(state.lastResult)) return;

  state.attemptEvalState = "evaluating";
  state.attemptEvalError = "";
  renderResultSummary();

  const retryEvalBtn = $("retryEvaluationBtn");
  if (retryEvalBtn) {
    retryEvalBtn.disabled = true;
    retryEvalBtn.textContent = "Evaluating...";
  }

  try {
    const idToken = await state.user.getIdToken();
    const res = await requestAttemptEvaluation(attemptId, idToken);
    if (!state.user || state.lastResult?.attemptId !== attemptId) return;

    // Update UI cleanly using Worker response if onSnapshot has not yet fired
    if (res?.evaluation && !isAttemptEvaluated(state.lastResult)) {
      state.lastResult = {
        ...state.lastResult,
        ...res.evaluation,
        attemptId,
        status: "evaluated"
      };
      state.attemptEvalState = "evaluated";
      state.attemptEvalError = "";
      renderResultSummary();
      await refreshStudentAttempts();
    }
  } catch (err) {
    if (!state.user || state.lastResult?.attemptId !== attemptId) return;
    if (!isAttemptEvaluated(state.lastResult)) {
      state.attemptEvalState = "failed";
      state.attemptEvalError =
        err?.message || "Automatic evaluation failed temporarily. Your answers are saved as Pending Evaluation.";
      renderResultSummary();
    }
  } finally {
    if (retryEvalBtn) {
      retryEvalBtn.disabled = false;
      retryEvalBtn.innerHTML = '<i class="fas fa-rotate-right" aria-hidden="true"></i> Retry Evaluation';
    }
  }
}

async function finalizeAndSubmitAssessment(autoSubmitted = false) {
  if (state.isSubmitting) return;
  state.isSubmitting = true;
  state.pendingAutoSubmitted = autoSubmitted;
  stopQuestionTimer();
  closeSubmitConfirmation(false);
  closeExitConfirmation(false);
  hideRetryBar();
  showBanner($("quizErrorBanner"), null, "");
  showBanner($("finalSubmitErrorBanner"), null, "");

  const confirmBtn = $("confirmSubmitBtn");
  const retryBtn = $("retrySubmitBtn");
  const codingRetryBtn = $("codingRetrySubmitBtn");
  const openSubmitBtn = $("openSubmitModalBtn");
  const finishBtn = $("codingFinishAssessmentBtn");
  if (confirmBtn) confirmBtn.disabled = true;
  if (retryBtn) {
    retryBtn.disabled = true;
    retryBtn.textContent = "Submitting...";
  }
  if (codingRetryBtn) {
    codingRetryBtn.disabled = true;
    codingRetryBtn.textContent = "Retrying...";
  }
  if (openSubmitBtn) openSubmitBtn.disabled = true;
  if (finishBtn) {
    finishBtn.disabled = true;
    finishBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Submitting Assessment...';
  }

  try {
    const course = getRegisteredCourse();
    if (!course) {
      throw new Error("Access denied: Assessments can only be submitted for your registered course.");
    }
    const lockedCourseId = course.courseId;
    const total = state.questions.length;
    const answeredCount = Object.keys(state.answers).length;
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - state.quizStartedEpochMs) / 1000));

    stopAttemptListener();
    const mcqOnly = isMcqOnlyCourse(lockedCourseId);
    const hasCoding = !mcqOnly && state.codingQuestions.length > 0;

    // Validate coding draft sizes before saving attempt so user can fix before commit
    if (hasCoding && state.codingController?.getPreparedResponses) {
      state.codingController.getPreparedResponses();
    }

    // Create the assessment attempt once; preserve activeAttemptId across retries
    let result = state.submittedAttemptSnapshot;
    if (!state.activeAttemptId || !result) {
      result = await submitAssessmentAttempt({
        studentUid: state.user.uid,
        studentName: state.profile?.fullName || state.user.displayName || "Student",
        studentEmail: state.profile?.email || state.user.email || "",
        courseId: lockedCourseId,
        courseTitle: course.title,
        level: state.selectedLevel,
        totalQuestions: total,
        answeredCount,
        answers: state.answers,
        questionIds: state.questions.map((q) => q.id),
        ...(hasCoding
          ? {
              assessmentFormat: "combined",
              codingQuestionIds: state.codingQuestions.map((q) => q.id)
            }
          : {
              assessmentFormat: "mcq"
            }),
        durationSeconds: elapsedSeconds,
        startedAtIso: state.quizStartedAtIso
      });
      state.activeAttemptId = result.attemptId;
      state.submittedAttemptSnapshot = result;
    }

    if (hasCoding && state.codingController?.submitPreparedCodingQuestions) {
      const codingSync = await state.codingController.submitPreparedCodingQuestions(state.activeAttemptId, {
        onProgress: ({ current, total: pendingTotal }) => {
          if (finishBtn) {
            finishBtn.innerHTML = `<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Evaluating Coding (${current}/${pendingTotal})...`;
          }
        }
      });

      if (codingSync.failed.length > 0) {
        const firstErr = codingSync.failed[0].error || "Failed to evaluate one or more coding solutions.";
        showBanner($("finalSubmitErrorBanner"), "error", firstErr);
        showRetryBar("Your MCQ answers are saved. Retry to finish evaluating remaining coding solutions without losing your work.");
        return;
      }
    }

    enterResultEvaluationPhase(result, autoSubmitted);
  } catch (err) {
    const errMsg = formatFirebaseError(err);
    showBanner($("quizErrorBanner"), "error", errMsg);
    showBanner($("finalSubmitErrorBanner"), "error", errMsg);
    showRetryBar(
      autoSubmitted
        ? "Auto-submit failed due to a connection or permission error. Click Retry Submission to save your answers."
        : "Submission failed. Your MCQ and coding answers are preserved locally — click Retry Submission to try again."
    );
  } finally {
    state.isSubmitting = false;
    if (confirmBtn) confirmBtn.disabled = false;
    if (retryBtn) {
      retryBtn.disabled = false;
      retryBtn.textContent = "Retry Submission";
    }
    if (codingRetryBtn) {
      codingRetryBtn.disabled = false;
      codingRetryBtn.textContent = "Retry Final Submission";
    }
    if (openSubmitBtn) openSubmitBtn.disabled = false;
    if (finishBtn) {
      finishBtn.disabled = false;
      finishBtn.innerHTML = '<i class="fas fa-flag-checkered" aria-hidden="true"></i> Submit Assessment';
    }
  }
}

function renderResultSummary() {
  const res = state.lastResult;
  if (!res) return;

  const evaluated = isAttemptEvaluated(res);
  const iconWrap = $("resultIconWrap");
  const iconEl = $("resultIcon");
  const headingEl = $("resultHeading");
  const subtitleEl = $("resultSubtitle");
  const heroEl = $("resultScoreHero");
  const grid = $("resultStatsGrid");
  if (!grid) return;

  const durationLabel = formatDurationLabel(res.durationSeconds);
  const levelLabel = ASSESSMENT_LEVELS[res.level]?.label || res.level;
  const maxScore = typeof res.maxScore === "number" ? res.maxScore : (res.totalQuestions || 0);
  const totalQ = typeof res.totalQuestions === "number" ? res.totalQuestions : 0;
  const unanswered =
    typeof res.unansweredCount === "number"
      ? res.unansweredCount
      : Math.max(0, totalQ - (Number(res.answeredCount) || 0));

  if (evaluated) {
    const scoreVal = typeof res.score === "number" ? res.score : 0;
    const pctVal =
      typeof res.percentage === "number"
        ? Math.round(res.percentage * 100) / 100
        : maxScore > 0
          ? Math.round((scoreVal / maxScore) * 10000) / 100
          : 0;
    const clampedPct = Math.max(0, Math.min(100, pctVal));
    const correctCount = typeof res.correctCount === "number" ? res.correctCount : "—";
    const incorrectCount = typeof res.incorrectCount === "number" ? res.incorrectCount : "—";

    if (iconWrap) iconWrap.classList.remove("is-pending");
    if (iconEl) iconEl.className = "fas fa-check";
    if (headingEl) headingEl.textContent = "Assessment Completed";
    if (subtitleEl) {
      subtitleEl.textContent = res.autoSubmitted
        ? "Time expired on the final question. Your assessment has been submitted and automatically evaluated."
        : "Your assessment has been automatically evaluated. Here is your result summary.";
    }
    if (heroEl) heroEl.classList.remove("rn-hidden");
    showBanner($("resultEvalError"), null, "");
    $("retryEvaluationBtn")?.classList.add("rn-hidden");
    $("reviewAnswersBtn")?.classList.toggle("rn-hidden", !res.attemptId);
    if ($("resultHeroScoreText")) $("resultHeroScoreText").textContent = `${scoreVal} / ${maxScore}`;
    if ($("resultHeroPctText")) $("resultHeroPctText").textContent = `${pctVal}%`;
    if ($("resultHeroProgressFill")) $("resultHeroProgressFill").style.width = `${clampedPct}%`;

    const isCombined = isCombinedAttempt(res);
    const codingPassed = typeof res.codingPassedCases === "number" ? res.codingPassedCases : 0;
    const codingTotal = typeof res.codingTotalCases === "number" ? res.codingTotalCases : 0;
    const codingFailed = Math.max(0, codingTotal - codingPassed);

    grid.innerHTML = isCombined
      ? `
        <div class="rn-result-stat"><span>Course Name</span><strong>${escapeHtml(res.courseTitle)}</strong></div>
        <div class="rn-result-stat"><span>Assessment Level</span><strong>${escapeHtml(levelLabel)}</strong></div>
        <div class="rn-result-stat"><span>Total Questions</span><strong>${escapeHtml(totalQ)} MCQ + ${escapeHtml(Array.isArray(res.codingQuestionIds) ? res.codingQuestionIds.length : 3)} Coding</strong></div>
        <div class="rn-result-stat"><span>Correct Answers</span><strong>${escapeHtml(correctCount)}</strong></div>
        <div class="rn-result-stat"><span>Incorrect Answers</span><strong>${escapeHtml(incorrectCount)}</strong></div>
        <div class="rn-result-stat"><span>Unanswered Questions</span><strong>${escapeHtml(unanswered)}</strong></div>
        <div class="rn-result-stat"><span>MCQ Score</span><strong>${escapeHtml(res.mcqScore ?? 0)} / ${escapeHtml(res.mcqMaxScore ?? totalQ)}</strong></div>
        <div class="rn-result-stat"><span>Coding Score</span><strong>${escapeHtml(res.codingScore ?? 0)} / ${escapeHtml(res.codingMaxScore ?? 30)}</strong></div>
        <div class="rn-result-stat"><span>Marks Obtained</span><strong>${escapeHtml(scoreVal)}</strong></div>
        <div class="rn-result-stat"><span>Total Marks</span><strong>${escapeHtml(maxScore)}</strong></div>
        <div class="rn-result-stat"><span>Percentage</span><strong>${escapeHtml(pctVal)}%</strong></div>
        <div class="rn-result-stat"><span>Test Cases Passed</span><strong>${escapeHtml(codingPassed)}</strong></div>
        <div class="rn-result-stat"><span>Test Cases Failed</span><strong>${escapeHtml(codingFailed)}</strong></div>
        <div class="rn-result-stat"><span>Time Taken</span><strong>${escapeHtml(durationLabel)}</strong></div>
        <div class="rn-result-stat"><span>Evaluation Status</span><strong><span class="rn-status-badge evaluated">Evaluated</span></strong></div>
      `
      : `
        <div class="rn-result-stat"><span>Course Name</span><strong>${escapeHtml(res.courseTitle)}</strong></div>
        <div class="rn-result-stat"><span>Assessment Level</span><strong>${escapeHtml(levelLabel)}</strong></div>
        <div class="rn-result-stat"><span>Total Questions</span><strong>${escapeHtml(totalQ)}</strong></div>
        <div class="rn-result-stat"><span>Correct Answers</span><strong>${escapeHtml(correctCount)}</strong></div>
        <div class="rn-result-stat"><span>Incorrect Answers</span><strong>${escapeHtml(incorrectCount)}</strong></div>
        <div class="rn-result-stat"><span>Unanswered Questions</span><strong>${escapeHtml(unanswered)}</strong></div>
        <div class="rn-result-stat"><span>Marks Obtained</span><strong>${escapeHtml(scoreVal)}</strong></div>
        <div class="rn-result-stat"><span>Total Marks</span><strong>${escapeHtml(maxScore)}</strong></div>
        <div class="rn-result-stat"><span>Percentage</span><strong>${escapeHtml(pctVal)}%</strong></div>
        <div class="rn-result-stat"><span>Time Taken</span><strong>${escapeHtml(durationLabel)}</strong></div>
        <div class="rn-result-stat"><span>Evaluation Status</span><strong><span class="rn-status-badge evaluated">Evaluated</span></strong></div>
      `;
  } else {
    $("reviewAnswersBtn")?.classList.add("rn-hidden");
    const isFailed = state.attemptEvalState === "failed";
    if (iconWrap) iconWrap.classList.add("is-pending");
    if (iconEl) iconEl.className = isFailed ? "fas fa-hourglass-half" : "fas fa-spinner fa-spin";
    if (headingEl) headingEl.textContent = isFailed ? "Pending Evaluation" : "Assessment Submitted";
    if (subtitleEl) {
      subtitleEl.textContent = isFailed
        ? "Your assessment is saved in Firestore and marked Pending Evaluation."
        : "Your assessment has been submitted. Evaluating your answers...";
    }
    if (heroEl) heroEl.classList.add("rn-hidden");
    showBanner($("resultEvalError"), isFailed ? "warning" : null, isFailed ? state.attemptEvalError : "");
    $("retryEvaluationBtn")?.classList.toggle("rn-hidden", !isFailed);

    const statusBadge = isFailed
      ? '<span class="rn-status-badge pending">Pending Evaluation</span>'
      : '<span class="rn-status-badge pending">Evaluating...</span>';

    grid.innerHTML = `
      <div class="rn-result-stat"><span>Course Name</span><strong>${escapeHtml(res.courseTitle)}</strong></div>
      <div class="rn-result-stat"><span>Assessment Level</span><strong>${escapeHtml(levelLabel)}</strong></div>
      <div class="rn-result-stat"><span>Questions Answered</span><strong>${res.answeredCount ?? 0} / ${totalQ}</strong></div>
      <div class="rn-result-stat"><span>Unanswered Questions</span><strong>${escapeHtml(unanswered)}</strong></div>
      <div class="rn-result-stat"><span>Time Taken</span><strong>${escapeHtml(durationLabel)}</strong></div>
      <div class="rn-result-stat"><span>Evaluation Status</span><strong>${statusBadge}</strong></div>
    `;
  }
}

async function handleStartAssessment() {
  const startBtn = $("startAssessmentBtn");
  showBanner($("dashboardNotice"), null, "");

  const registeredCourse = getRegisteredCourse();
  if (!registeredCourse) {
    showBanner(
      $("dashboardNotice"),
      "error",
      "Access restricted: You can only take assessments for your registered course."
    );
    if (startBtn) startBtn.disabled = true;
    return;
  }

  // Enforce student's registered course regardless of UI state
  state.selectedCourseId = registeredCourse.courseId;

  if (startBtn) {
    startBtn.disabled = true;
    startBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Loading Questions...';
  }

  try {
    const mcqOnly = isMcqOnlyCourse(registeredCourse.courseId);
    const [questions, codingQuestions] = await Promise.all([
      getAssessmentQuestions(registeredCourse.courseId, state.selectedLevel),
      mcqOnly ? Promise.resolve([]) : getCodingQuestions(registeredCourse.courseId, state.selectedLevel).catch(() => [])
    ]);
    if (!questions.length) {
      const level = ASSESSMENT_LEVELS[state.selectedLevel];
      showBanner(
        $("dashboardNotice"),
        "info",
        `No questions are uploaded yet for ${registeredCourse.title} (${level?.label || state.selectedLevel} level). Question bank setup is ready — add questions in Firestore when available.`
      );
      return;
    }

    state.questions = questions;
    state.codingQuestions = mcqOnly ? [] : codingQuestions;
    state.activeAttemptId = null;
    state.submittedAttemptSnapshot = null;
    state.currentQuestionIndex = 0;
    state.answers = {};
    state.questionTimers = {};
    questions.forEach((_, idx) => {
      state.questionTimers[idx] = QUESTION_DURATION_SECONDS;
    });
    state.quizStartedAtIso = new Date().toISOString();
    state.quizStartedEpochMs = Date.now();
    state.isSubmitModalOpen = false;
    state.isExitModalOpen = false;

    const hasCoding = !mcqOnly && state.codingQuestions.length > 0;
    if (!hasCoding) {
      state.codingController?.cleanup?.();
    }
    // Show single final Submit Assessment button after Coding section in combined flow;
    // keep per-quiz button only for MCQ-only courses/levels.
    $("openSubmitModalBtn")?.classList.toggle("rn-hidden", hasCoding);

    hideRetryBar();
    showBanner($("quizErrorBanner"), null, "");
    showBanner($("finalSubmitErrorBanner"), null, "");
    setActiveSection("quizSection");
    renderActiveQuestion();

    if (hasCoding && state.codingController) {
      await state.codingController.openWorkspace({
        questions: state.codingQuestions,
        existingSubmissions: []
      });
    }
    updateFinalSubmitSummary();
  } catch (err) {
    showBanner($("dashboardNotice"), "error", formatFirebaseError(err));
  } finally {
    if (startBtn) {
      startBtn.disabled = !getRegisteredCourse();
      startBtn.innerHTML = '<i class="fas fa-play" aria-hidden="true"></i> Start Assessment';
    }
  }
}

async function refreshStudentAttempts() {
  if (!state.user) return;
  try {
    state.attempts = await getStudentAttempts(state.user.uid);
    renderAttemptsHistory();
  } catch (err) {
    if (err?.code === "permission-denied") {
      renderAttemptsHistory();
    } else {
      console.warn("Failed to load attempts:", err);
    }
  }
}

async function hydrateAuthenticatedDashboard(user, options = {}) {
  state.user = user;
  state.profile = options.profile || null;
  showBanner($("dashboardNotice"), null, "");

  if (!state.profile) {
    try {
      state.profile = await getStudentProfile(user.uid);
    } catch (err) {
      showBanner(
        $("dashboardNotice"),
        "warning",
        err?.code === "permission-denied"
          ? formatFirebaseError(err)
          : "Unable to load your full student profile right now. You remain signed in — please refresh if details look incomplete."
      );
    }
  }

  if (!state.profile && options.fallbackProfile) {
    state.profile = options.fallbackProfile;
  }

  if (options.warning) {
    showBanner($("dashboardNotice"), "warning", options.warning);
  }

  try {
    state.courses = await getCoursesWithMetadata();
  } catch {
    state.courses = APPROVED_COURSES.filter((c) => c.isActive !== false);
  }

  populateCourseDropdown();

  const registeredCourse = getRegisteredCourse();
  state.selectedCourseId = registeredCourse ? registeredCourse.courseId : "";

  if ($("startAssessmentBtn")) {
    $("startAssessmentBtn").disabled = !registeredCourse;
  }

  if (!registeredCourse && !options.warning) {
    const registeredId = state.profile?.courseId;
    showBanner(
      $("dashboardNotice"),
      "warning",
      registeredId
        ? `Your registered course (${registeredId}) is currently unavailable in the active assessment catalog.`
        : "No registered course profile was found for your account. Assessment access is restricted to your registered course."
    );
  }

  renderStudentHeader();
  renderCourseSelectionGrid();
  renderLevelCards();
  updateSelectedAssessmentSummary();
  setActiveSection("dashboardSection");
  await refreshStudentAttempts();
}

function bindEvents() {
  $("tabLoginBtn")?.addEventListener("click", () => switchAuthPanel("login"));
  $("tabRegisterBtn")?.addEventListener("click", () => switchAuthPanel("register"));
  $("openForgotBtn")?.addEventListener("click", () => switchAuthPanel("forgot"));
  $("backToLoginBtn")?.addEventListener("click", () => switchAuthPanel("login"));

  Object.entries(REG_FIELD_UI).forEach(([fieldKey, cfg]) => {
    const inputEl = $(cfg.inputId);
    if (!inputEl) return;
    const evtName = inputEl.tagName === "SELECT" ? "change" : "input";
    inputEl.addEventListener(evtName, () => {
      showBanner($("registerGeneralError"), null, "");
      const errorEl = $(cfg.errorId);
      const values = getRegistrationFormValues();

      if (errorEl && !errorEl.classList.contains("rn-hidden")) {
        setRegistrationFieldError(fieldKey, validateRegistrationField(fieldKey, values));
      }
      if (fieldKey === "password") {
        const confirmErr = $("regConfirmPasswordError");
        if (confirmErr && !confirmErr.classList.contains("rn-hidden")) {
          setRegistrationFieldError("confirmPassword", validateRegistrationField("confirmPassword", values));
        }
        updatePasswordMatchHint();
      } else if (fieldKey === "confirmPassword") {
        updatePasswordMatchHint();
      } else if (fieldKey === "phone") {
        const altErr = $("regAltPhoneError");
        if (altErr && !altErr.classList.contains("rn-hidden")) {
          setRegistrationFieldError("alternatePhone", validateRegistrationField("alternatePhone", values));
        }
      }
    });
  });

  $("loginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (state.isLoggingIn || state.isRegistering) return;
    const btn = $("loginSubmitBtn");
    showBanner($("authFeedback"), null, "");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Signing In...";
    }
    state.isLoggingIn = true;
    try {
      const user = await loginStudent($("loginEmail").value, $("loginPassword").value);
      $("loginForm").reset();
      const mySeq = ++state.authEventSeq;
      setActiveSection("authLoadingSection");
      state.isLoggingIn = false;
      await hydrateAuthenticatedDashboard(user);
      if (state.authEventSeq !== mySeq) return;
    } catch (err) {
      state.isLoggingIn = false;
      setActiveSection("authSection");
      switchAuthPanel("login");
      showBanner($("authFeedback"), "error", formatFirebaseError(err));
    } finally {
      state.isLoggingIn = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Sign In to Assessment Portal";
      }
    }
  });

  $("registerForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("registerSubmitBtn");
    showBanner($("authFeedback"), null, "");
    clearAllRegistrationErrors();

    const formValues = getRegistrationFormValues();
    const validation = validateRegistrationInput(formValues);
    if (!validation.valid) {
      renderRegistrationFieldErrors(validation.fieldErrors);
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Creating Account...";
    }

    state.isRegistering = true;
    try {
      const result = await registerStudent(formValues);
      $("registerForm").reset();
      clearAllRegistrationErrors();
      updatePasswordMatchHint();
      state.isRegistering = false;

      await hydrateAuthenticatedDashboard(result.user, {
        profile: result.profile
      });
    } catch (err) {
      state.isRegistering = false;
      if (err?.fieldErrors) {
        renderRegistrationFieldErrors(err.fieldErrors);
      } else {
        showBanner($("registerGeneralError"), "error", formatFirebaseError(err));
      }
    } finally {
      state.isRegistering = false;
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Create Student Account";
      }
    }
  });

  $("forgotForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("forgotSubmitBtn");
    showBanner($("authFeedback"), null, "");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Sending Reset Link...";
    }
    try {
      await resetStudentPassword($("forgotEmail").value);
      showBanner(
        $("authFeedback"),
        "success",
        "Password reset instructions have been sent if an account exists for that email."
      );
      $("forgotForm").reset();
    } catch (err) {
      showBanner($("authFeedback"), "error", formatFirebaseError(err));
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Send Password Reset Link";
      }
    }
  });

  $("logoutBtn")?.addEventListener("click", async () => {
    state.authEventSeq += 1;
    stopQuestionTimer();
    stopAttemptListener();
    state.codingController?.cleanup();
    closeSubmitConfirmation(false);
    closeExitConfirmation(false);
    await logoutStudent();
  });

  $("startAssessmentBtn")?.addEventListener("click", handleStartAssessment);

  $("prevQuestionBtn")?.addEventListener("click", () => {
    navigateToQuestion(state.currentQuestionIndex - 1);
  });

  $("nextQuestionBtn")?.addEventListener("click", () => {
    navigateToQuestion(state.currentQuestionIndex + 1);
  });

  $("openSubmitModalBtn")?.addEventListener("click", openSubmitConfirmation);
  $("cancelSubmitBtn")?.addEventListener("click", () => closeSubmitConfirmation(true));
  $("confirmSubmitBtn")?.addEventListener("click", () => finalizeAndSubmitAssessment(false));
  $("retrySubmitBtn")?.addEventListener("click", () => finalizeAndSubmitAssessment(state.pendingAutoSubmitted));
  $("codingRetrySubmitBtn")?.addEventListener("click", () => finalizeAndSubmitAssessment(state.pendingAutoSubmitted));

  $("exitQuizBtn")?.addEventListener("click", openExitConfirmation);
  $("cancelExitBtn")?.addEventListener("click", () => closeExitConfirmation(true));
  $("confirmExitBtn")?.addEventListener("click", confirmExitAssessment);

  $("submitConfirmModal")?.addEventListener("click", (e) => {
    if (e.target === $("submitConfirmModal")) {
      closeSubmitConfirmation(true);
    }
  });

  $("exitConfirmModal")?.addEventListener("click", (e) => {
    if (e.target === $("exitConfirmModal")) {
      closeExitConfirmation(true);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.isSubmitModalOpen) closeSubmitConfirmation(true);
      if (state.isExitModalOpen) closeExitConfirmation(true);
    }
  });

  $("retryEvaluationBtn")?.addEventListener("click", () => {
    if (state.lastResult?.attemptId) {
      triggerWorkerEvaluationForResult(state.lastResult.attemptId);
    }
  });

  $("backToDashboardBtn")?.addEventListener("click", () => {
    stopAttemptListener();
    state.reviewData = null;
    setActiveSection("dashboardSection");
    refreshStudentAttempts();
  });

  $("reviewAnswersBtn")?.addEventListener("click", () => {
    const attemptId = state.lastResult?.attemptId || state.lastResult?.id || "";
    if (attemptId) openAnswerReview(attemptId);
  });

  $("backToResultsFromReviewBtn")?.addEventListener("click", () => {
    if (state.lastResult) {
      renderResultSummary();
      setActiveSection("resultSection");
    } else {
      setActiveSection("dashboardSection");
    }
  });

  $("attemptsTableBody")?.addEventListener("click", (e) => {
    const btn = e.target?.closest?.("[data-review-attempt-id]");
    if (!btn) return;
    const attemptId = String(btn.getAttribute("data-review-attempt-id") || "").trim();
    if (!attemptId) return;
    const attempt = state.attempts.find((a) => String(a.attemptId || a.id || "").trim() === attemptId);
    if (attempt) {
      state.lastResult = { ...attempt, attemptId };
      state.attemptEvalState = isAttemptEvaluated(state.lastResult) ? "evaluated" : "evaluating";
    }
    openAnswerReview(attemptId);
  });

  $("reviewFilterBar")?.addEventListener("click", (e) => {
    const btn = e.target.closest?.("[data-review-filter]");
    if (!btn) return;
    state.reviewFilter = btn.getAttribute("data-review-filter") || "all";
    state.reviewActiveItemKey = null;
    renderAnswerReview();
  });

  $("reviewQuestionNav")?.addEventListener("click", (e) => {
    const chip = e.target.closest?.("[data-review-key]");
    if (!chip) return;
    const key = chip.getAttribute("data-review-key");
    if (key) selectReviewItem(key);
  });

  $("reviewPrevBtn")?.addEventListener("click", () => stepReviewItem(-1));
  $("reviewNextBtn")?.addEventListener("click", () => stepReviewItem(1));
}

function getFilteredReviewEntries() {
  const data = state.reviewData;
  if (!data) return { allEntries: [], visibleEntries: [] };
  const mcqs = (Array.isArray(data.mcqReview) ? data.mcqReview : []).map((m, idx) => ({
    key: `mcq-${m.questionId || idx}`,
    kind: "mcq",
    label: `Q${idx + 1}`,
    status: m.status || "unanswered",
    item: m,
    displayNumber: idx + 1
  }));
  const codings = (Array.isArray(data.codingReview) ? data.codingReview : []).map((c, idx) => ({
    key: `coding-${c.codingQuestionId || idx}`,
    kind: "coding",
    label: `C${idx + 1}`,
    status: c.reviewStatus || "unanswered",
    item: c,
    displayNumber: idx + 1
  }));
  const allEntries = [...mcqs, ...codings];
  const filter = state.reviewFilter || "all";
  const visibleEntries = filter === "all" ? allEntries : allEntries.filter((e) => e.status === filter);
  return { allEntries, visibleEntries };
}

function selectReviewItem(key) {
  state.reviewActiveItemKey = key;
  document.querySelectorAll("#reviewQuestionNav [data-review-key]").forEach((el) => {
    el.classList.toggle("is-active", el.getAttribute("data-review-key") === key);
  });
  const cardEl = document.querySelector(`[data-review-card-key="${key}"]`);
  if (cardEl && typeof cardEl.scrollIntoView === "function") {
    cardEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  updateReviewStepButtons();
}

function stepReviewItem(delta) {
  const { visibleEntries } = getFilteredReviewEntries();
  if (!visibleEntries.length) return;
  let idx = visibleEntries.findIndex((e) => e.key === state.reviewActiveItemKey);
  if (idx === -1) idx = 0;
  const nextIdx = Math.max(0, Math.min(visibleEntries.length - 1, idx + delta));
  selectReviewItem(visibleEntries[nextIdx].key);
}

function updateReviewStepButtons() {
  const { visibleEntries } = getFilteredReviewEntries();
  const idx = visibleEntries.findIndex((e) => e.key === state.reviewActiveItemKey);
  if ($("reviewPrevBtn")) $("reviewPrevBtn").disabled = !visibleEntries.length || idx <= 0;
  if ($("reviewNextBtn")) $("reviewNextBtn").disabled = !visibleEntries.length || idx === visibleEntries.length - 1;
}

function renderMcqReviewCardHtml(entry) {
  const m = entry.item;
  const letters = ["A", "B", "C", "D"];
  const statusLabel =
    m.status === "correct"
      ? "Correct"
      : m.status === "incorrect"
        ? "Incorrect"
        : "Unanswered";

  const optionsHtml = (Array.isArray(m.options) ? m.options : [])
    .map((optText, optIdx) => {
      const isCorrect = m.correctIndex === optIdx;
      const isSelected = m.selectedIndex === optIdx;
      const cls = isCorrect
        ? "is-correct-opt"
        : isSelected && !isCorrect
          ? "is-wrong-selected"
          : "";
      let tag = "";
      if (isCorrect && isSelected) tag = '<span class="rn-review-opt-tag">Your Answer · Correct</span>';
      else if (isCorrect) tag = '<span class="rn-review-opt-tag">Correct Answer</span>';
      else if (isSelected) tag = '<span class="rn-review-opt-tag">Your Answer</span>';

      return `
        <div class="rn-review-opt ${cls}" aria-readonly="true">
          <span><strong>${letters[optIdx]}.</strong> ${escapeHtml(optText)}</span>
          ${tag}
        </div>
      `;
    })
    .join("");

  const correctLabel =
    m.correctIndex !== null && m.correctIndex >= 0 && m.correctIndex <= 3 && m.options?.[m.correctIndex] !== undefined
      ? `Option ${letters[m.correctIndex]} (${m.options[m.correctIndex]})`
      : "Unavailable";
  const explanationText = m.explanation
    ? m.explanation
    : `No detailed explanation was recorded for this question. Verified correct answer: ${correctLabel}.`;

  return `
    <article class="rn-card rn-review-card is-${escapeHtml(m.status)}" data-review-card-key="${escapeHtml(entry.key)}">
      <div class="rn-review-card-head">
        <div>
          <strong>Question ${entry.displayNumber}</strong>
          <span class="rn-field-hint" style="margin-left: 8px;">Marks: ${escapeHtml(m.earnedMarks ?? 0)} / ${escapeHtml(m.marks ?? 1)}</span>
        </div>
        <span class="rn-review-badge is-${escapeHtml(m.status)}">${escapeHtml(statusLabel)}</span>
      </div>
      <div class="rn-review-stem">${escapeHtml(m.questionText)}</div>
      <div class="rn-review-options">${optionsHtml}</div>
      <div class="rn-review-explanation">
        <strong><i class="fas fa-lightbulb" aria-hidden="true"></i> Explanation:</strong>
        ${escapeHtml(explanationText)}
      </div>
    </article>
  `;
}

function renderCodingReviewCardHtml(entry) {
  const c = entry.item;
  const statusBadgeText = c.evaluationStatus || (c.reviewStatus === "correct" ? "Accepted" : c.reviewStatus === "incorrect" ? "Failed" : "Not Submitted");
  const expectedText = c.expectedOutput || (c.sampleCases?.[0]?.expectedOutput ?? "(not configured)");
  const submittedCodeText = c.submittedCode ? c.submittedCode : "(No code submitted for this question)";
  const sampleSolutionText = c.sampleSolution ? c.sampleSolution : "(No reference solution configured yet by administrator.)";
  const solutionExplanationText = c.solutionExplanation
    ? c.solutionExplanation
    : "No detailed solution walkthrough was configured for this coding question.";

  const sampleCasesHtml = Array.isArray(c.sampleResults) && c.sampleResults.length
    ? c.sampleResults
        .map(
          (sr) => `
            <div style="padding: 8px 10px; border: 1px solid #e5e7eb; border-radius: 6px; margin-bottom: 6px; background: ${sr.passed ? "#ecfdf5" : "#fef2f2"};">
              <strong>Sample #${sr.testNumber}: ${sr.passed ? "Passed" : escapeHtml(sr.status || "Failed")}</strong>
              <div style="font-size:0.82rem;margin-top:4px;">Expected: <code>${escapeHtml(sr.expectedOutput || "")}</code> · Actual: <code>${escapeHtml(sr.actualOutput || "")}</code></div>
            </div>
          `
        )
        .join("")
    : Array.isArray(c.sampleCases) && c.sampleCases.length
      ? c.sampleCases
          .map(
            (sc, i) => `
              <div style="padding: 8px 10px; border: 1px solid #e5e7eb; border-radius: 6px; margin-bottom: 6px; background: #f9fafb;">
                <strong>Sample #${i + 1}</strong>
                <div style="font-size:0.82rem;margin-top:4px;">Input: <code>${escapeHtml(sc.input || "(empty)")}</code> · Expected Output: <code>${escapeHtml(sc.expectedOutput || "")}</code></div>
              </div>
            `
          )
          .join("")
      : "";

  return `
    <article class="rn-card rn-review-card is-${escapeHtml(entry.status)}" data-review-card-key="${escapeHtml(entry.key)}">
      <div class="rn-review-card-head">
        <div>
          <strong>Coding Question ${entry.displayNumber}: ${escapeHtml(c.title)}</strong>
          <span class="rn-field-hint" style="margin-left: 8px;">Score: ${escapeHtml(c.score)} / ${escapeHtml(c.maxScore)}</span>
        </div>
        <span class="rn-review-badge is-${escapeHtml(entry.status)}">${escapeHtml(statusBadgeText)}</span>
      </div>

      <p style="white-space: pre-wrap; margin-bottom: 12px;">${escapeHtml(c.description)}</p>

      <div class="rn-result-grid" style="margin-bottom: 12px;">
        <div class="rn-result-stat"><span>Programming Language</span><strong>${escapeHtml(c.languageName || c.languageId || "N/A")}</strong></div>
        <div class="rn-result-stat"><span>Evaluation Result</span><strong>${escapeHtml(statusBadgeText)}</strong></div>
        <div class="rn-result-stat"><span>Test Cases Passed / Failed</span><strong>${escapeHtml(c.passedCount)} Passed · ${escapeHtml(c.failedCount)} Failed (${escapeHtml(c.totalCases)} Total)</strong></div>
        <div class="rn-result-stat"><span>Expected Sample Output</span><strong><code>${escapeHtml(expectedText)}</code></strong></div>
      </div>

      ${sampleCasesHtml ? `<div style="margin-bottom: 12px;">${sampleCasesHtml}</div>` : ""}
      ${c.compileOutput ? `<div class="rn-alert rn-alert-error" style="margin-bottom:10px;"><pre style="white-space:pre-wrap;margin:0;">Compilation Output:\n${escapeHtml(c.compileOutput)}</pre></div>` : ""}
      ${c.stderr ? `<div class="rn-alert rn-alert-error" style="margin-bottom:10px;"><pre style="white-space:pre-wrap;margin:0;">Runtime Error:\n${escapeHtml(c.stderr)}</pre></div>` : ""}

      <div class="rn-review-code-grid">
        <div class="rn-review-code-box">
          <h5>Your Submitted Code (${escapeHtml(c.languageName || c.languageId || "None")})</h5>
          <pre class="rn-review-code-pre"><code>${escapeHtml(submittedCodeText)}</code></pre>
        </div>
        <div class="rn-review-code-box">
          <h5>Sample Solution / Reference Code</h5>
          <pre class="rn-review-code-pre"><code>${escapeHtml(sampleSolutionText)}</code></pre>
        </div>
      </div>

      <div class="rn-review-explanation" style="margin-top: 12px;">
        <strong><i class="fas fa-lightbulb" aria-hidden="true"></i> Solution Explanation:</strong>
        ${escapeHtml(solutionExplanationText)}
      </div>
    </article>
  `;
}

function renderAnswerReview() {
  const data = state.reviewData;
  if (!data) return;

  const { allEntries, visibleEntries } = getFilteredReviewEntries();
  if (!state.reviewActiveItemKey || !visibleEntries.some((e) => e.key === state.reviewActiveItemKey)) {
    state.reviewActiveItemKey = visibleEntries[0]?.key || null;
  }

  const att = data.attempt || state.lastResult || {};
  const lvlLabel = ASSESSMENT_LEVELS[att.level]?.label || att.level || "";
  if ($("reviewAttemptMeta")) {
    const score = typeof att.score === "number" ? att.score : 0;
    const maxScore = typeof att.maxScore === "number" ? att.maxScore : 0;
    const pct = typeof att.percentage === "number" ? `${Math.round(att.percentage * 100) / 100}%` : "";
    $("reviewAttemptMeta").textContent = `${att.courseTitle || ""} · ${lvlLabel} · Score: ${score} / ${maxScore}${pct ? ` (${pct})` : ""}`;
  }

  if ($("reviewCountAll")) $("reviewCountAll").textContent = String(allEntries.length);
  if ($("reviewCountCorrect")) $("reviewCountCorrect").textContent = String(allEntries.filter((e) => e.status === "correct").length);
  if ($("reviewCountIncorrect")) $("reviewCountIncorrect").textContent = String(allEntries.filter((e) => e.status === "incorrect").length);
  if ($("reviewCountUnanswered")) $("reviewCountUnanswered").textContent = String(allEntries.filter((e) => e.status === "unanswered").length);

  document.querySelectorAll("#reviewFilterBar [data-review-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-review-filter") === state.reviewFilter);
  });

  if ($("reviewQuestionNav")) {
    $("reviewQuestionNav").innerHTML = visibleEntries
      .map((entry) => `
        <button type="button" class="rn-review-nav-chip is-${escapeHtml(entry.status)}${entry.key === state.reviewActiveItemKey ? " is-active" : ""}" data-review-key="${escapeHtml(entry.key)}">
          ${escapeHtml(entry.label)}
        </button>
      `)
      .join("");
  }

  const mcqEntries = visibleEntries.filter((e) => e.kind === "mcq");
  const codingEntries = visibleEntries.filter((e) => e.kind === "coding");

  if ($("reviewMcqList")) $("reviewMcqList").innerHTML = mcqEntries.map(renderMcqReviewCardHtml).join("");
  $("reviewMcqSection")?.classList.toggle("rn-hidden", mcqEntries.length === 0);

  if ($("reviewCodingList")) $("reviewCodingList").innerHTML = codingEntries.map(renderCodingReviewCardHtml).join("");
  $("reviewCodingSection")?.classList.toggle("rn-hidden", codingEntries.length === 0);

  $("reviewEmptyFilterBox")?.classList.toggle("rn-hidden", visibleEntries.length > 0);
  updateReviewStepButtons();
}

async function openAnswerReview(attemptId) {
  if (!state.user || !attemptId) return;
  state.reviewFilter = "all";
  state.reviewActiveItemKey = null;
  state.reviewData = null;

  showBanner($("reviewErrorBanner"), null, "");
  $("reviewContentWrap")?.classList.add("rn-hidden");
  $("reviewLoadingBox")?.classList.remove("rn-hidden");
  setActiveSection("reviewSection");

  try {
    const idToken = await state.user.getIdToken();
    const res = await fetchAttemptReview(attemptId, idToken);
    if (!state.user) return;
    state.reviewData = res;
    if (res?.attempt) {
      const normalizedAttempt = res.attempt.evaluation ? res.attempt.evaluation : res.attempt;
      state.lastResult = { ...state.lastResult, ...normalizedAttempt, attemptId };
    }
    $("reviewLoadingBox")?.classList.add("rn-hidden");
    $("reviewContentWrap")?.classList.remove("rn-hidden");
    renderAnswerReview();
  } catch (err) {
    $("reviewLoadingBox")?.classList.add("rn-hidden");
    showBanner(
      $("reviewErrorBanner"),
      "error",
      err?.message || "Unable to load answer review right now. Please try again."
    );
  }
}

function enterResultEvaluationPhase(result, autoSubmitted = false) {
  state.codingController?.cleanup();
  const attemptId = result?.attemptId || result?.id || "";
  state.lastResult = { ...result, ...(attemptId ? { attemptId } : {}), autoSubmitted };
  state.attemptEvalState = isAttemptEvaluated(state.lastResult) ? "evaluated" : "evaluating";
  state.attemptEvalError = "";
  renderResultSummary();
  setActiveSection("resultSection");
  refreshStudentAttempts();

  if (!isAttemptEvaluated(state.lastResult) && attemptId) {
    state.attemptUnsubscribe = subscribeToAttemptResult(
      attemptId,
      async (updated) => {
        if (!state.user || state.lastResult?.attemptId !== (updated.attemptId || updated.id || attemptId)) return;
        const wasEvaluated = isAttemptEvaluated(state.lastResult);
        state.lastResult = {
          ...state.lastResult,
          ...updated,
          attemptId: updated.attemptId || updated.id || attemptId,
          autoSubmitted
        };
        if (isAttemptEvaluated(state.lastResult)) {
          state.attemptEvalState = "evaluated";
          state.attemptEvalError = "";
        }
        renderResultSummary();
        if (!wasEvaluated && isAttemptEvaluated(state.lastResult)) {
          await refreshStudentAttempts();
        }
      },
      (err) => {
        console.warn("Unable to listen for live evaluation update:", err?.code || err?.message);
      }
    );

    triggerWorkerEvaluationForResult(attemptId);
  }
}

function resetUnauthenticatedState() {
  state.user = null;
  state.profile = null;
  state.attempts = [];
  state.questions = [];
  state.codingQuestions = [];
  state.activeAttemptId = null;
  state.submittedAttemptSnapshot = null;
  state.lastResult = null;
  state.reviewData = null;
  state.answers = {};
  state.questionTimers = {};
  state.isSubmitModalOpen = false;
  state.isExitModalOpen = false;
  setActiveSection("authSection");
  switchAuthPanel("login");
}

async function initAssessmentModule() {
  populateCourseDropdown();
  bindPasswordToggles();
  bindEvents();
  state.codingController = createCodingWorkspaceController({
    getAuthUser: () => state.user,
    getAttemptId: () => state.activeAttemptId,
    onCodingSubmitted: () => {
      refreshStudentAttempts();
    },
    onStateChange: () => {
      updateFinalSubmitSummary();
    },
    onFinishAssessment: () => {
      openSubmitConfirmation();
    }
  });
  setActiveSection("authLoadingSection");

  await waitForStudentAuthReady();

  subscribeToAuthState(async (user) => {
    if (state.isRegistering || state.isLoggingIn) {
      // Login / registration handlers explicitly hydrate the dashboard once ready
      return;
    }

    const mySeq = ++state.authEventSeq;
    stopQuestionTimer();
    stopAttemptListener();
    state.codingController?.cleanup();

    if (user) {
      try {
        await hydrateAuthenticatedDashboard(user);
      } catch (err) {
        if (state.authEventSeq === mySeq) {
          setActiveSection("dashboardSection");
          showBanner($("dashboardNotice"), "warning", formatFirebaseError(err));
        }
      }
    } else {
      if (state.authEventSeq === mySeq) {
        resetUnauthenticatedState();
      }
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAssessmentModule);
} else {
  initAssessmentModule();
}
