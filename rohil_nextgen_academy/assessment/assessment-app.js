import {
  registerStudent,
  loginStudent,
  resetStudentPassword,
  logoutStudent,
  subscribeToAuthState,
  formatFirebaseError,
  validateRegistrationInput,
  validateRegistrationField
} from "./auth-service.js";
import {
  APPROVED_COURSES,
  ASSESSMENT_LEVELS,
  getStudentProfile,
  getCoursesWithMetadata,
  getAssessmentQuestions,
  getCodingQuestions,
  submitAssessmentAttempt,
  getStudentAttempts,
  subscribeToAttemptResult
} from "./firestore-service.js";
import { requestAttemptEvaluation } from "./evaluator-client.js";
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
  codingController: null,
  currentQuestionIndex: 0,
  answers: {},
  questionTimers: {},
  secondsLeft: QUESTION_DURATION_SECONDS,
  timerIntervalId: null,
  quizStartedAtIso: null,
  quizStartedEpochMs: 0,
  lastResult: null,
  attemptUnsubscribe: null,
  attemptEvalState: "idle",
  attemptEvalError: "",
  isRegistering: false,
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
  return attempt?.status === "evaluated" || typeof attempt?.score === "number";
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
  const bar = $("quizRetryBar");
  if (bar) bar.classList.add("rn-hidden");
}

function showRetryBar(message) {
  const bar = $("quizRetryBar");
  const textEl = $("quizRetryText");
  if (textEl && message) textEl.textContent = message;
  if (bar) bar.classList.remove("rn-hidden");
}

function setActiveSection(sectionId) {
  state.activeView = sectionId;
  ["authLoadingSection", "authSection", "dashboardSection", "quizSection", "codingSection", "resultSection"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("rn-hidden", id !== sectionId);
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

  grid.innerHTML = `
    <div class="rn-course-card selected" data-course-id="${escapeHtml(registeredCourse.courseId)}">
      <div class="rn-course-card-top">
        <span class="rn-course-cat">${escapeHtml(registeredCourse.category)}</span>
        <span class="rn-enrolled-tag">Registered Course</span>
      </div>
      <div class="rn-course-title">${escapeHtml(registeredCourse.title)}</div>
      <div class="rn-course-specs">Basic (15) · Intermediate (15) · Advanced (20)</div>
    </div>
  `;
}

function renderLevelCards() {
  const container = $("levelsGrid");
  if (!container) return;

  container.innerHTML = Object.values(ASSESSMENT_LEVELS)
    .map((lvl) => {
      const isSelected = state.selectedLevel === lvl.id;
      return `
        <button type="button" class="rn-level-card${isSelected ? " selected" : ""}" data-level-id="${escapeHtml(lvl.id)}">
          <div class="rn-level-name">${escapeHtml(lvl.label)}</div>
          <div class="rn-level-count">${lvl.questionCount} MCQ + ${lvl.codingQuestionCount || 3} Coding</div>
          <div class="rn-level-desc">${escapeHtml(lvl.description)}</div>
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
    labelEl.textContent = course
      ? `${course.title} — ${level.label} (${level.questionCount} MCQ + ${level.codingQuestionCount || 3} Coding)`
      : "No active registered course available";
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
      const isCombined = attempt.assessmentFormat === "combined" || (Array.isArray(attempt.codingQuestionIds) && attempt.codingQuestionIds.length > 0);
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

      return `
        <tr>
          <td>${escapeHtml(attempt.courseTitle || attempt.courseId)}</td>
          <td>${escapeHtml(ASSESSMENT_LEVELS[attempt.level]?.label || attempt.level)}</td>
          <td>${escapeHtml(mcqText)}</td>
          <td>${escapeHtml(codingText)}</td>
          <td>${escapeHtml(combinedScoreText)}</td>
          <td>${escapeHtml(pctText)}</td>
          <td>${statusBadge}</td>
          <td>${escapeHtml(dateStr)}</td>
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
      } else {
        finalizeAndSubmitAssessment(true);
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
  const hasCoding = state.codingQuestions.length > 0;
  textEl.textContent = hasCoding
    ? `You have answered ${answered} of ${total} MCQ questions (${unanswered} unanswered). Once saved, your MCQ responses cannot be edited and you will enter the ${state.codingQuestions.length}-problem Coding Assessment.`
    : `You have answered ${answered} of ${total} questions (${unanswered} unanswered). Once submitted, your responses will be recorded and cannot be edited.`;
  const confirmBtn = $("confirmSubmitBtn");
  if (confirmBtn) {
    confirmBtn.textContent = hasCoding ? "Save MCQ & Start Coding" : "Confirm & Submit";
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
  state.questions = [];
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

  const confirmBtn = $("confirmSubmitBtn");
  const retryBtn = $("retrySubmitBtn");
  const openSubmitBtn = $("openSubmitModalBtn");
  if (confirmBtn) confirmBtn.disabled = true;
  if (retryBtn) {
    retryBtn.disabled = true;
    retryBtn.textContent = "Submitting...";
  }
  if (openSubmitBtn) openSubmitBtn.disabled = true;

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
    const hasCoding = state.codingQuestions.length > 0;
    const result = await submitAssessmentAttempt({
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
        : {}),
      durationSeconds: elapsedSeconds,
      startedAtIso: state.quizStartedAtIso
    });

    state.activeAttemptId = result.attemptId;

    if (hasCoding && state.codingController) {
      setActiveSection("codingSection");
      await state.codingController.openWorkspace({
        questions: state.codingQuestions,
        existingSubmissions: []
      });
      await refreshStudentAttempts();
      return;
    }

    enterResultEvaluationPhase(result, autoSubmitted);
  } catch (err) {
    const errMsg = formatFirebaseError(err);
    showBanner($("quizErrorBanner"), "error", errMsg);
    showRetryBar(
      autoSubmitted
        ? "Auto-submit failed due to a connection or permission error. Click Retry Submission to save your answers."
        : "Submission failed. Your answers are preserved locally — click Retry Submission to try again."
    );
  } finally {
    state.isSubmitting = false;
    if (confirmBtn) confirmBtn.disabled = false;
    if (retryBtn) {
      retryBtn.disabled = false;
      retryBtn.textContent = "Retry Submission";
    }
    if (openSubmitBtn) openSubmitBtn.disabled = false;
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
    if ($("resultHeroScoreText")) $("resultHeroScoreText").textContent = `${scoreVal} / ${maxScore}`;
    if ($("resultHeroPctText")) $("resultHeroPctText").textContent = `${pctVal}%`;
    if ($("resultHeroProgressFill")) $("resultHeroProgressFill").style.width = `${clampedPct}%`;

    const isCombined = res.assessmentFormat === "combined" || (Array.isArray(res.codingQuestionIds) && res.codingQuestionIds.length > 0) || typeof res.codingMaxScore === "number";
    const codingPassed = typeof res.codingPassedCases === "number" ? res.codingPassedCases : 0;
    const codingTotal = typeof res.codingTotalCases === "number" ? res.codingTotalCases : 0;
    const codingFailed = Math.max(0, codingTotal - codingPassed);

    grid.innerHTML = isCombined
      ? `
        <div class="rn-result-stat"><span>Course Name</span><strong>${escapeHtml(res.courseTitle)}</strong></div>
        <div class="rn-result-stat"><span>Assessment Level</span><strong>${escapeHtml(levelLabel)}</strong></div>
        <div class="rn-result-stat"><span>MCQ Score</span><strong>${escapeHtml(res.mcqScore ?? 0)} / ${escapeHtml(res.mcqMaxScore ?? totalQ)}</strong></div>
        <div class="rn-result-stat"><span>Coding Score</span><strong>${escapeHtml(res.codingScore ?? 0)} / ${escapeHtml(res.codingMaxScore ?? 30)}</strong></div>
        <div class="rn-result-stat"><span>Combined Score</span><strong>${escapeHtml(scoreVal)}</strong></div>
        <div class="rn-result-stat"><span>Maximum Marks</span><strong>${escapeHtml(maxScore)}</strong></div>
        <div class="rn-result-stat"><span>Percentage</span><strong>${escapeHtml(pctVal)}%</strong></div>
        <div class="rn-result-stat"><span>Test Cases Passed</span><strong>${escapeHtml(codingPassed)}</strong></div>
        <div class="rn-result-stat"><span>Test Cases Failed</span><strong>${escapeHtml(codingFailed)}</strong></div>
        <div class="rn-result-stat"><span>MCQ Correct / Incorrect</span><strong>${escapeHtml(correctCount)} / ${escapeHtml(incorrectCount)}</strong></div>
        <div class="rn-result-stat"><span>Time Taken</span><strong>${escapeHtml(durationLabel)}</strong></div>
        <div class="rn-result-stat"><span>Evaluation Status</span><strong><span class="rn-status-badge evaluated">Evaluated</span></strong></div>
      `
      : `
        <div class="rn-result-stat"><span>Course Name</span><strong>${escapeHtml(res.courseTitle)}</strong></div>
        <div class="rn-result-stat"><span>Assessment Level</span><strong>${escapeHtml(levelLabel)}</strong></div>
        <div class="rn-result-stat"><span>Score</span><strong>${escapeHtml(scoreVal)}</strong></div>
        <div class="rn-result-stat"><span>Maximum Marks</span><strong>${escapeHtml(maxScore)}</strong></div>
        <div class="rn-result-stat"><span>Percentage</span><strong>${escapeHtml(pctVal)}%</strong></div>
        <div class="rn-result-stat"><span>Correct Answers</span><strong>${escapeHtml(correctCount)}</strong></div>
        <div class="rn-result-stat"><span>Incorrect Answers</span><strong>${escapeHtml(incorrectCount)}</strong></div>
        <div class="rn-result-stat"><span>Unanswered Questions</span><strong>${escapeHtml(unanswered)}</strong></div>
        <div class="rn-result-stat"><span>Time Taken</span><strong>${escapeHtml(durationLabel)}</strong></div>
        <div class="rn-result-stat"><span>Evaluation Status</span><strong><span class="rn-status-badge evaluated">Evaluated</span></strong></div>
      `;
  } else {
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
    const [questions, codingQuestions] = await Promise.all([
      getAssessmentQuestions(registeredCourse.courseId, state.selectedLevel),
      getCodingQuestions(registeredCourse.courseId, state.selectedLevel).catch(() => [])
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
    state.codingQuestions = codingQuestions;
    state.activeAttemptId = null;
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

    hideRetryBar();
    showBanner($("quizErrorBanner"), null, "");
    setActiveSection("quizSection");
    renderActiveQuestion();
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
      if (err?.code === "permission-denied") {
        showBanner($("dashboardNotice"), "warning", formatFirebaseError(err));
      }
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
    const btn = $("loginSubmitBtn");
    showBanner($("authFeedback"), null, "");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Signing In...";
    }
    try {
      await loginStudent($("loginEmail").value, $("loginPassword").value);
      $("loginForm").reset();
    } catch (err) {
      showBanner($("authFeedback"), "error", formatFirebaseError(err));
    } finally {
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
    stopQuestionTimer();
    stopAttemptListener();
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
    setActiveSection("dashboardSection");
    refreshStudentAttempts();
  });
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

function initAssessmentModule() {
  populateCourseDropdown();
  bindPasswordToggles();
  bindEvents();
  state.codingController = createCodingWorkspaceController({
    getAuthUser: () => state.user,
    getAttemptId: () => state.activeAttemptId,
    onCodingSubmitted: () => {
      refreshStudentAttempts();
    },
    onFinishAssessment: () => {
      if (!state.activeAttemptId) return;
      const targetAttemptId = state.activeAttemptId;
      const existing = state.attempts.find((a) => a.attemptId === targetAttemptId || a.id === targetAttemptId);
      const course = getRegisteredCourse();
      enterResultEvaluationPhase(
        existing
          ? { ...existing, attemptId: existing.attemptId || existing.id || targetAttemptId }
          : {
              attemptId: targetAttemptId,
              courseTitle: course?.title || state.selectedCourseId,
              level: state.selectedLevel,
              assessmentFormat: "combined",
              codingQuestionIds: state.codingQuestions.map((q) => q.id),
              totalQuestions: state.questions.length,
              answeredCount: Object.keys(state.answers).length,
              durationSeconds: Math.max(1, Math.round((Date.now() - state.quizStartedEpochMs) / 1000)),
              status: "submitted"
            },
        state.pendingAutoSubmitted
      );
    }
  });
  setActiveSection("authLoadingSection");

  subscribeToAuthState(async (user) => {
    if (state.isRegistering) {
      // Wait for registration to finish writing profile to Firestore before hydrating dashboard
      return;
    }

    stopQuestionTimer();
    stopAttemptListener();
    state.codingController?.cleanup();
    if (user) {
      await hydrateAuthenticatedDashboard(user);
    } else {
      state.user = null;
      state.profile = null;
      state.attempts = [];
      state.questions = [];
      state.codingQuestions = [];
      state.activeAttemptId = null;
      state.answers = {};
      state.questionTimers = {};
      state.isSubmitModalOpen = false;
      state.isExitModalOpen = false;
      setActiveSection("authSection");
      switchAuthPanel("login");
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAssessmentModule);
} else {
  initAssessmentModule();
}
