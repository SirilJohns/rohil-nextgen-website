/**
 * VS Code-inspired Multi-Language Coding Assessment Workspace (Monaco Editor + OnlineCompiler.io via Worker).
 * - Lazy-loads Monaco Editor only when `#codingSection` opens.
 * - Dynamically populates supported compilers from GET /code/compilers.
 * - Preserves code drafts and language selections per question while switching Q1/Q2/Q3.
 */

import {
  fetchSupportedCompilers,
  runCodingSandbox,
  submitCodingSolution
} from "./evaluator-client.js";

const MONACO_CDN_BASE = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min";
const MAX_CLIENT_SOURCE_BYTES = 100 * 1024;

let monacoLoadPromise = null;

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

function inferStarterCode(monacoLang, compilerId = "") {
  const lang = String(monacoLang || "").toLowerCase();
  const cid = String(compilerId || "").toLowerCase();
  if (lang === "python" || cid.includes("python")) {
    return "# Read input from stdin and print output\nimport sys\n\ndef solve():\n    data = sys.stdin.read()\n    # Write your solution here\n\nif __name__ == '__main__':\n    solve()\n";
  }
  if (lang === "java" || (cid.includes("java") && !cid.includes("javascript"))) {
    return "import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n";
  }
  if (lang === "cpp" || cid.includes("cpp") || cid.includes("c++")) {
    return "#include <iostream>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n";
  }
  if (lang === "c") {
    return "#include <stdio.h>\n\nint main(void) {\n    // Write your solution here\n    return 0;\n}\n";
  }
  if (lang === "javascript" || lang === "typescript") {
    return "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8');\n// Write your solution here\n";
  }
  if (lang === "csharp") {
    return "using System;\n\npublic class Program {\n    public static void Main() {\n        // Write your solution here\n    }\n}\n";
  }
  if (lang === "go") {
    return "package main\n\nimport \"fmt\"\n\nfunc main() {\n    // Write your solution here\n    _ = fmt.Sprint()\n}\n";
  }
  if (lang === "rust") {
    return "use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    let _ = io::stdin().read_to_string(&mut input);\n}\n";
  }
  if (lang === "php") {
    return "<?php\n$input = stream_get_contents(STDIN);\n// Write your solution here\n";
  }
  if (lang === "ruby") {
    return "input = STDIN.read\n# Write your solution here\n";
  }
  if (lang === "kotlin") {
    return "fun main() {\n    // Write your solution here\n}\n";
  }
  if (lang === "swift") {
    return "import Foundation\n// Write your solution here\n";
  }
  return "// Write your solution here\n";
}

function loadMonacoLazily() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.resolve(null);
  }
  if (window.monaco?.editor) {
    return Promise.resolve(window.monaco);
  }
  if (monacoLoadPromise) return monacoLoadPromise;

  monacoLoadPromise = new Promise((resolve) => {
    const existingLoader = document.querySelector('script[data-rn-monaco-loader="true"]');
    const bootEditor = () => {
      if (typeof window.require !== "function") {
        resolve(null);
        return;
      }
      try {
        window.require.config({ paths: { vs: `${MONACO_CDN_BASE}/vs` } });
        window.MonacoEnvironment = {
          getWorkerUrl: () =>
            `data:text/javascript;charset=utf-8,${encodeURIComponent(
              `self.MonacoEnvironment = { baseUrl: '${MONACO_CDN_BASE}/' }; importScripts('${MONACO_CDN_BASE}/vs/base/worker/workerMain.min.js');`
            )}`
        };
        window.require(["vs/editor/editor.main"], () => resolve(window.monaco || null), () => resolve(null));
      } catch {
        resolve(null);
      }
    };

    if (existingLoader) {
      if (typeof window.require === "function") bootEditor();
      else existingLoader.addEventListener("load", bootEditor, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = `${MONACO_CDN_BASE}/vs/loader.js`;
    script.async = true;
    script.setAttribute("data-rn-monaco-loader", "true");
    script.addEventListener("load", bootEditor, { once: true });
    script.addEventListener("error", () => resolve(null), { once: true });
    document.head?.appendChild(script);
  });

  return monacoLoadPromise;
}

export function createCodingWorkspaceController({ getAuthUser, getAttemptId, onCodingSubmitted, onFinishAssessment, onStateChange }) {
  const cState = {
    questions: [],
    currentIndex: 0,
    allCompilers: [],
    selectedCompilerByQ: new Map(), // questionId -> compilerId
    draftsByKey: new Map(), // `${questionId}::${compilerId}` -> code string
    stagedByQ: new Set(), // questionId values edited/run/staged before final submit
    submissionsByQ: new Map(), // questionId -> submission result object
    lastRunResultByQ: new Map(), // questionId -> latest Run / Submit console result
    activeConsoleTab: "output",
    monacoInstance: null,
    useFallbackTextarea: false,
    isRunning: false,
    isSubmitting: false,
    retryCountdownId: null,
    retryWaitSeconds: 0,
    eventsBound: false
  };

  function clearRetryCountdown() {
    if (cState.retryCountdownId) {
      clearInterval(cState.retryCountdownId);
      cState.retryCountdownId = null;
    }
    cState.retryWaitSeconds = 0;
  }

  function startRetryCountdown(seconds, baseMessage) {
    clearRetryCountdown();
    const wait = Math.max(1, Math.min(120, Math.round(Number(seconds) || 5)));
    cState.retryWaitSeconds = wait;
    updateActionButtons();
    showCodingBanner("warning", `${baseMessage} Retry available in ${cState.retryWaitSeconds}s.`);

    cState.retryCountdownId = setInterval(() => {
      cState.retryWaitSeconds = Math.max(0, cState.retryWaitSeconds - 1);
      if (cState.retryWaitSeconds <= 0) {
        clearRetryCountdown();
        showCodingBanner("info", "Execution slot ready. You may retry Run Code or Submit Code now (your code draft is preserved).");
        updateActionButtons();
      } else {
        showCodingBanner("warning", `${baseMessage} Retry available in ${cState.retryWaitSeconds}s.`);
      }
    }, 1000);
  }

  function showCodingBanner(type, message) {
    const el = $("codingStatusBanner");
    if (!el) return;
    if (!message) {
      el.className = "rn-alert rn-hidden";
      el.innerHTML = "";
      return;
    }
    const icon = type === "error" ? "fa-circle-exclamation" : type === "warning" ? "fa-triangle-exclamation" : "fa-circle-info";
    el.className = `rn-alert rn-alert-${type}`;
    el.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i><div>${escapeHtml(message)}</div>`;
  }

  function getCurrentQuestion() {
    return cState.questions[cState.currentIndex] || null;
  }

  function getAllowedCompilersForQuestion(question) {
    if (!question) return [];
    const allowed = Array.isArray(question.allowedCompilers) ? question.allowedCompilers.filter(Boolean) : [];
    if (!allowed.length) return cState.allCompilers;
    return cState.allCompilers.filter((c) => allowed.includes(c.id));
  }

  function getEditorCode() {
    if (cState.monacoInstance) {
      return cState.monacoInstance.getValue();
    }
    return $("codingFallbackTextarea")?.value || "";
  }

  function setEditorCode(code, monacoLanguage) {
    if (cState.monacoInstance && window.monaco?.editor) {
      const model = cState.monacoInstance.getModel();
      if (model) {
        window.monaco.editor.setModelLanguage(model, monacoLanguage || "plaintext");
      }
      if (cState.monacoInstance.getValue() !== code) {
        cState.monacoInstance.setValue(code);
      }
    }
    const fallbackEl = $("codingFallbackTextarea");
    if (fallbackEl) fallbackEl.value = code;
  }

  function getStarterTemplateFor(question, compiler) {
    if (!question || !compiler) return "";
    const starters = question.starterCodeByLanguage || {};
    if (typeof starters[compiler.id] === "string" && starters[compiler.id]) {
      return starters[compiler.id];
    }
    if (typeof starters[compiler.monacoLanguage] === "string" && starters[compiler.monacoLanguage]) {
      return starters[compiler.monacoLanguage];
    }
    return inferStarterCode(compiler.monacoLanguage, compiler.id);
  }

  function getPreparedCount() {
    let count = 0;
    for (const q of cState.questions) {
      if (cState.submissionsByQ.has(q.id) || cState.stagedByQ.has(q.id)) {
        count += 1;
      }
    }
    return count;
  }

  function refreshProgressLabel() {
    if ($("codingProgressSummary")) {
      const prepared = getPreparedCount();
      const submitted = cState.submissionsByQ.size;
      const total = cState.questions.length;
      $("codingProgressSummary").textContent =
        submitted > 0 && submitted === prepared
          ? `${submitted} / ${total} Submitted`
          : `${prepared} / ${total} Ready`;
    }
  }

  function saveCurrentDraft() {
    const q = getCurrentQuestion();
    if (!q) return;
    const compilerId = cState.selectedCompilerByQ.get(q.id);
    if (!compilerId) return;
    const code = getEditorCode();
    cState.draftsByKey.set(`${q.id}::${compilerId}`, code);

    const compilerObj = getAllowedCompilersForQuestion(q).find((c) => c.id === compilerId);
    const starter = getStarterTemplateFor(q, compilerObj);
    if (code.trim() && code.trim() !== starter.trim()) {
      cState.stagedByQ.add(q.id);
    }
    refreshProgressLabel();
    if (typeof onStateChange === "function") onStateChange();
  }

  function resolveInitialCodeFor(question, compiler) {
    const key = `${question.id}::${compiler.id}`;
    if (cState.draftsByKey.has(key)) {
      return cState.draftsByKey.get(key);
    }
    return getStarterTemplateFor(question, compiler);
  }

  function updateActionButtons() {
    const q = getCurrentQuestion();
    const attemptId = typeof getAttemptId === "function" ? getAttemptId() : null;
    const isSubmitted = q ? cState.submissionsByQ.has(q.id) : false;
    const isStaged = q ? cState.stagedByQ.has(q.id) : false;
    const lockedByCooldown = cState.retryWaitSeconds > 0;
    const runBtn = $("codingRunBtn");
    const submitBtn = $("codingSubmitBtn");
    const finishBtn = $("codingFinishAssessmentBtn");

    if (runBtn) {
      runBtn.disabled = !q || cState.isRunning || cState.isSubmitting || lockedByCooldown || !cState.selectedCompilerByQ.get(q?.id);
    }
    if (submitBtn) {
      submitBtn.disabled = !q || isSubmitted || cState.isRunning || cState.isSubmitting || lockedByCooldown || !cState.selectedCompilerByQ.get(q?.id);
      submitBtn.innerHTML = isSubmitted
        ? '<i class="fas fa-check" aria-hidden="true"></i> Submitted'
        : cState.isSubmitting
          ? '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Submitting...'
          : !attemptId
            ? isStaged
              ? '<i class="fas fa-check" aria-hidden="true"></i> Response Saved'
              : '<i class="fas fa-bookmark" aria-hidden="true"></i> Save Response'
            : '<i class="fas fa-paper-plane" aria-hidden="true"></i> Submit Code';
    }
    if (finishBtn) {
      finishBtn.disabled = cState.isSubmitting;
    }
  }

  function renderQuestionTabsAndProblem() {
    const navEl = $("codingQuestionTabs");
    const q = getCurrentQuestion();
    if (navEl) {
      navEl.innerHTML = cState.questions
        .map((item, idx) => {
          const isCurrent = idx === cState.currentIndex;
          const isSub = cState.submissionsByQ.has(item.id);
          const isStaged = !isSub && cState.stagedByQ.has(item.id);
          return `
            <button type="button" class="rn-coding-qtab${isCurrent ? " active" : ""}${isSub ? " submitted" : isStaged ? " staged" : ""}" data-coding-idx="${idx}">
              <span>Q${idx + 1}</span>
              ${isSub || isStaged ? '<i class="fas fa-check-circle" aria-hidden="true"></i>' : ""}
            </button>
          `;
        })
        .join("");
    }

    if (!q) return;
    if ($("codingProblemTitle")) $("codingProblemTitle").textContent = `${cState.currentIndex + 1}. ${q.title}`;
    if ($("codingProblemMarks")) $("codingProblemMarks").textContent = `${q.marks} Marks`;
    if ($("codingProblemDescription")) $("codingProblemDescription").textContent = q.description;
    if ($("codingInputFormat")) $("codingInputFormat").textContent = q.inputFormat || "Standard input";
    if ($("codingOutputFormat")) $("codingOutputFormat").textContent = q.outputFormat || "Standard output";
    if ($("codingConstraints")) $("codingConstraints").textContent = q.constraints || "Standard time & memory limits";
    if ($("codingSampleInput")) $("codingSampleInput").textContent = q.sampleInput || "(empty)";
    if ($("codingSampleOutput")) $("codingSampleOutput").textContent = q.sampleOutput || "(empty)";
    refreshProgressLabel();

    renderLanguageDropdownForQuestion(q);
    renderBottomConsole();
    updateActionButtons();
  }

  function renderLanguageDropdownForQuestion(question) {
    const select = $("codingLanguageSelect");
    if (!select) return;
    const compilers = getAllowedCompilersForQuestion(question);

    if (!compilers.length) {
      select.innerHTML = '<option value="">No compilers available</option>';
      select.disabled = true;
      return;
    }

    select.disabled = false;
    let selectedId = cState.selectedCompilerByQ.get(question.id);
    if (!selectedId || !compilers.some((c) => c.id === selectedId)) {
      selectedId = compilers[0].id;
      cState.selectedCompilerByQ.set(question.id, selectedId);
    }

    select.innerHTML = compilers
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
      .join("");
    select.value = selectedId;

    const activeCompiler = compilers.find((c) => c.id === selectedId) || compilers[0];
    const code = resolveInitialCodeFor(question, activeCompiler);
    setEditorCode(code, activeCompiler.monacoLanguage);
  }

  function renderBottomConsole() {
    document.querySelectorAll(".rn-console-tab[data-console-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-console-tab") === cState.activeConsoleTab);
    });

    const bodyEl = $("codingConsoleBody");
    const q = getCurrentQuestion();
    if (!bodyEl) return;

    const latest = q ? (cState.submissionsByQ.get(q.id) || cState.lastRunResultByQ.get(q.id) || null) : null;
    if (!latest) {
      bodyEl.innerHTML = '<div class="rn-console-empty">Run Code or Submit Code to inspect output, test cases, errors, time, and memory.</div>';
      return;
    }

    if (cState.activeConsoleTab === "output") {
      if (typeof latest.stdout === "string" && latest.mode === "custom") {
        bodyEl.innerHTML = `<pre class="rn-console-pre">${escapeHtml(latest.stdout || "(no output)")}</pre>`;
      } else if (Array.isArray(latest.sampleResults) && latest.sampleResults.length) {
        const first = latest.sampleResults[0];
        bodyEl.innerHTML = `<pre class="rn-console-pre">Sample 1 Output:\n${escapeHtml(first.actualOutput || "(no output)")}</pre>`;
      } else {
        bodyEl.innerHTML = `<div class="rn-console-empty">Status: <strong>${escapeHtml(latest.status)}</strong></div>`;
      }
      return;
    }

    if (cState.activeConsoleTab === "tests") {
      const sampleHtml = Array.isArray(latest.sampleResults) && latest.sampleResults.length
        ? latest.sampleResults
            .map(
              (s) => `
                <div class="rn-tc-card ${s.passed ? "pass" : "fail"}">
                  <div class="rn-tc-head">
                    <strong>Sample Case #${s.testNumber}</strong>
                    <span>${s.passed ? "Passed" : escapeHtml(s.status || "Failed")}</span>
                  </div>
                  <div class="rn-tc-io">
                    <div><small>Input:</small><pre>${escapeHtml(s.input || "(empty)")}</pre></div>
                    <div><small>Expected:</small><pre>${escapeHtml(s.expectedOutput || "(empty)")}</pre></div>
                    <div><small>Actual:</small><pre>${escapeHtml(s.actualOutput || "(empty)")}</pre></div>
                  </div>
                </div>
              `
            )
            .join("")
        : '<div class="rn-console-empty">No sample test cases in this run.</div>';

      const hiddenSummary =
        typeof latest.hiddenTotalCount === "number" && latest.hiddenTotalCount > 0
          ? `<div class="rn-hidden-tc-summary">Private Hidden Tests: <strong>${latest.hiddenPassedCount} / ${latest.hiddenTotalCount} Passed</strong> (inputs &amp; expected outputs are kept private)</div>`
          : "";

      bodyEl.innerHTML = `
        <div class="rn-tc-summary-bar">
          <span>Overall Verdict: <strong>${escapeHtml(latest.status)}</strong></span>
          <span>Passed: <strong>${latest.passedCount ?? 0} / ${latest.totalCases ?? 0}</strong></span>
          ${typeof latest.score === "number" ? `<span>Marks: <strong>${latest.score} / ${latest.maxScore}</strong></span>` : ""}
        </div>
        ${hiddenSummary}
        <div class="rn-tc-list">${sampleHtml}</div>
      `;
      return;
    }

    if (cState.activeConsoleTab === "errors") {
      const compErr = latest.compileOutput || "";
      const rtErr = latest.stderr || "";
      if (!compErr && !rtErr) {
        bodyEl.innerHTML = '<div class="rn-console-empty">No compilation or runtime errors reported.</div>';
        return;
      }
      bodyEl.innerHTML = `
        ${compErr ? `<div style="margin-bottom: 10px;"><strong style="color:#fca5a5;">Compilation Error:</strong><pre class="rn-console-pre is-err">${escapeHtml(compErr)}</pre></div>` : ""}
        ${rtErr ? `<div><strong style="color:#fca5a5;">Runtime Error (stderr):</strong><pre class="rn-console-pre is-err">${escapeHtml(rtErr)}</pre></div>` : ""}
      `;
      return;
    }

    if (cState.activeConsoleTab === "metrics") {
      bodyEl.innerHTML = `
        <div class="rn-console-metrics">
          <div><span>Status</span><strong>${escapeHtml(latest.status || "—")}</strong></div>
          <div><span>Execution Time</span><strong>${typeof latest.executionTimeSec === "number" ? `${latest.executionTimeSec}s` : "—"}</strong></div>
          <div><span>Memory Usage</span><strong>${typeof latest.memoryKb === "number" && latest.memoryKb > 0 ? `${latest.memoryKb} KB` : "—"}</strong></div>
        </div>
      `;
    }
  }

  async function handleRunCodeClick() {
    const q = getCurrentQuestion();
    const user = getAuthUser();
    if (!q || !user || cState.isRunning || cState.isSubmitting || cState.retryWaitSeconds > 0) return;

    const compilerId = cState.selectedCompilerByQ.get(q.id);
    const sourceCode = getEditorCode();
    if (!sourceCode.trim()) {
      showCodingBanner("warning", "Please write some code before running.");
      return;
    }
    if (new TextEncoder().encode(sourceCode).length > MAX_CLIENT_SOURCE_BYTES) {
      showCodingBanner("error", "Source code exceeds the 100 KB Free Plan limit.");
      return;
    }

    saveCurrentDraft();
    showCodingBanner(null, "");
    cState.stagedByQ.add(q.id);
    cState.isRunning = true;
    updateActionButtons();
    if ($("codingRunBtn")) $("codingRunBtn").innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Running...';

    try {
      const idToken = await user.getIdToken();
      const useCustom = Boolean($("codingUseCustomStdin")?.checked);
      const customInput = useCustom ? String($("codingCustomStdinInput")?.value || "") : undefined;

      const res = await runCodingSandbox(
        { codingQuestionId: q.id, compiler: compilerId, sourceCode, ...(useCustom ? { customInput } : {}) },
        idToken
      );

      cState.lastRunResultByQ.set(q.id, { mode: res.mode, ...res.result });
      if (res.result?.compileOutput || res.result?.stderr) {
        cState.activeConsoleTab = "errors";
      } else if (res.mode === "custom") {
        cState.activeConsoleTab = "output";
      } else {
        cState.activeConsoleTab = "tests";
      }
      renderQuestionTabsAndProblem();
      renderBottomConsole();
    } catch (err) {
      if ((err?.status === 429 || err?.status === 503) && err?.retryAfterSec) {
        startRetryCountdown(err.retryAfterSec, err.message);
      } else {
        showCodingBanner("error", err?.message || "Unable to run code right now. Your code draft is preserved.");
      }
    } finally {
      cState.isRunning = false;
      if ($("codingRunBtn")) $("codingRunBtn").innerHTML = '<i class="fas fa-play" aria-hidden="true"></i> Run Code';
      updateActionButtons();
    }
  }

  async function handleSubmitCodeClick() {
    const q = getCurrentQuestion();
    const user = getAuthUser();
    const attemptId = typeof getAttemptId === "function" ? getAttemptId() : null;
    if (!q || !user || cState.isRunning || cState.isSubmitting || cState.retryWaitSeconds > 0) return;
    if (cState.submissionsByQ.has(q.id)) return;

    const compilerId = cState.selectedCompilerByQ.get(q.id);
    const sourceCode = getEditorCode();
    if (!sourceCode.trim()) {
      showCodingBanner("warning", "Please write your solution before saving or submitting code.");
      return;
    }
    if (new TextEncoder().encode(sourceCode).length > MAX_CLIENT_SOURCE_BYTES) {
      showCodingBanner("error", "Source code exceeds the 100 KB Free Plan limit.");
      return;
    }

    saveCurrentDraft();
    cState.stagedByQ.add(q.id);

    // Unified single-submit flow: stage coding response until Final Assessment Submission
    if (!attemptId) {
      renderQuestionTabsAndProblem();
      showCodingBanner(
        "info",
        `Code response saved for Question #${cState.currentIndex + 1}. You can switch between questions and click Submit Assessment below to submit MCQ and Coding answers together.`
      );
      if (typeof onStateChange === "function") onStateChange();
      return;
    }

    showCodingBanner(null, "");
    cState.isSubmitting = true;
    updateActionButtons();

    try {
      const idToken = await user.getIdToken();
      const res = await submitCodingSolution(
        { attemptId, codingQuestionId: q.id, compiler: compilerId, sourceCode },
        idToken
      );
      if (res?.submission) {
        cState.submissionsByQ.set(q.id, res.submission);
        cState.lastRunResultByQ.set(q.id, res.submission);
      }
      cState.activeConsoleTab = res?.submission?.compileOutput || res?.submission?.stderr ? "errors" : "tests";
      renderQuestionTabsAndProblem();
      showCodingBanner(
        "info",
        `Code submitted for Question #${cState.currentIndex + 1}: ${res?.submission?.passedCount ?? 0} / ${res?.submission?.totalCases ?? 0} test cases passed (${res?.submission?.score ?? 0} / ${res?.submission?.maxScore ?? q.marks} marks).`
      );
      if (typeof onCodingSubmitted === "function") {
        onCodingSubmitted(res);
      }
    } catch (err) {
      if ((err?.status === 429 || err?.status === 503) && err?.retryAfterSec) {
        startRetryCountdown(err.retryAfterSec, err.message);
      } else {
        showCodingBanner("error", err?.message || "Code submission failed temporarily. Your code is preserved for retry.");
      }
    } finally {
      cState.isSubmitting = false;
      updateActionButtons();
    }
  }

  function bindWorkspaceEvents() {
    if (cState.eventsBound) return;
    cState.eventsBound = true;

    $("codingQuestionTabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest?.("[data-coding-idx]");
      if (!btn) return;
      const nextIdx = Number(btn.getAttribute("data-coding-idx"));
      if (Number.isInteger(nextIdx) && nextIdx >= 0 && nextIdx < cState.questions.length && nextIdx !== cState.currentIndex) {
        saveCurrentDraft();
        cState.currentIndex = nextIdx;
        showCodingBanner(null, "");
        renderQuestionTabsAndProblem();
      }
    });

    $("codingLanguageSelect")?.addEventListener("change", (e) => {
      const q = getCurrentQuestion();
      if (!q) return;
      saveCurrentDraft();
      const nextId = e.target.value;
      cState.selectedCompilerByQ.set(q.id, nextId);
      const compilers = getAllowedCompilersForQuestion(q);
      const selected = compilers.find((c) => c.id === nextId);
      if (selected) {
        setEditorCode(resolveInitialCodeFor(q, selected), selected.monacoLanguage);
      }
      updateActionButtons();
    });

    $("codingFallbackTextarea")?.addEventListener("input", saveCurrentDraft);
    $("codingRunBtn")?.addEventListener("click", handleRunCodeClick);
    $("codingSubmitBtn")?.addEventListener("click", handleSubmitCodeClick);
    $("codingFinishAssessmentBtn")?.addEventListener("click", () => {
      saveCurrentDraft();
      if (typeof onFinishAssessment === "function") onFinishAssessment();
    });

    $("codingUseCustomStdin")?.addEventListener("change", () => {
      $("codingCustomStdinWrap")?.classList.toggle("rn-hidden", !$("codingUseCustomStdin")?.checked);
    });

    document.querySelectorAll(".rn-console-tab[data-console-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        cState.activeConsoleTab = tabBtn.getAttribute("data-console-tab") || "output";
        renderBottomConsole();
      });
    });
  }

  function getPreparedResponses() {
    saveCurrentDraft();
    const items = [];
    for (let idx = 0; idx < cState.questions.length; idx += 1) {
      const q = cState.questions[idx];
      if (!q || cState.submissionsByQ.has(q.id)) continue;
      const compilers = getAllowedCompilersForQuestion(q);
      const compilerId = cState.selectedCompilerByQ.get(q.id) || compilers[0]?.id || "";
      if (!compilerId) continue;
      const key = `${q.id}::${compilerId}`;
      const compilerObj = compilers.find((c) => c.id === compilerId);
      const sourceCode = cState.draftsByKey.has(key)
        ? cState.draftsByKey.get(key)
        : getStarterTemplateFor(q, compilerObj);
      const starter = getStarterTemplateFor(q, compilerObj);
      const hasCustomCode = Boolean(sourceCode && sourceCode.trim() && (cState.stagedByQ.has(q.id) || sourceCode.trim() !== starter.trim()));
      if (!hasCustomCode) continue;
      if (new TextEncoder().encode(sourceCode).length > MAX_CLIENT_SOURCE_BYTES) {
        const sizeErr = new Error(`Coding Question #${idx + 1} (${q.title}) source code exceeds the 100 KB Free Plan limit.`);
        sizeErr.code = "SOURCE_TOO_LARGE";
        throw sizeErr;
      }
      items.push({ index: idx, question: q, compilerId, sourceCode });
    }
    return items;
  }

  async function submitPreparedCodingQuestions(attemptId, { onProgress } = {}) {
    if (!attemptId) {
      return { submittedCount: cState.submissionsByQ.size, failed: [{ error: "Missing attemptId for coding submission." }] };
    }
    const user = getAuthUser();
    if (!user) {
      return { submittedCount: cState.submissionsByQ.size, failed: [{ error: "Missing authenticated user session." }] };
    }

    const pending = getPreparedResponses();
    const failed = [];
    if (!pending.length) {
      return { submittedCount: cState.submissionsByQ.size, failed };
    }

    cState.isSubmitting = true;
    updateActionButtons();
    try {
      const idToken = await user.getIdToken();
      for (let i = 0; i < pending.length; i += 1) {
        const item = pending[i];
        if (typeof onProgress === "function") {
          onProgress({ current: i + 1, total: pending.length, question: item.question });
        }
        try {
          const res = await submitCodingSolution(
            {
              attemptId,
              codingQuestionId: item.question.id,
              compiler: item.compilerId,
              sourceCode: item.sourceCode
            },
            idToken
          );
          if (res?.submission) {
            cState.submissionsByQ.set(item.question.id, res.submission);
            cState.lastRunResultByQ.set(item.question.id, res.submission);
          }
          if (typeof onCodingSubmitted === "function") {
            onCodingSubmitted(res);
          }
        } catch (err) {
          failed.push({
            question: item.question,
            index: item.index,
            error: err?.message || `Failed to submit Coding Question #${item.index + 1}`,
            status: err?.status || 0,
            retryAfterSec: err?.retryAfterSec || null
          });
          if (err?.status === 429 || err?.status === 503) {
            if (err.retryAfterSec) startRetryCountdown(err.retryAfterSec, err.message);
            break;
          }
        }
      }
      renderQuestionTabsAndProblem();
      return { submittedCount: cState.submissionsByQ.size, failed };
    } finally {
      cState.isSubmitting = false;
      updateActionButtons();
    }
  }

  async function openWorkspace({ questions, existingSubmissions = [] }) {
    bindWorkspaceEvents();
    clearRetryCountdown();
    cState.questions = Array.isArray(questions) ? questions : [];
    cState.currentIndex = 0;
    cState.selectedCompilerByQ.clear();
    cState.draftsByKey.clear();
    cState.stagedByQ.clear();
    cState.submissionsByQ.clear();
    cState.lastRunResultByQ.clear();
    cState.activeConsoleTab = "output";
    showCodingBanner("info", "Loading Monaco Editor and active compilers...");

    for (const sub of existingSubmissions) {
      if (sub?.codingQuestionId && sub.status !== "evaluating") {
        cState.submissionsByQ.set(sub.codingQuestionId, sub);
        cState.lastRunResultByQ.set(sub.codingQuestionId, sub);
      }
    }

    // Initialize Monaco lazily on first open
    const mountEl = $("monacoEditorMount");
    if (mountEl && !cState.monacoInstance && !cState.useFallbackTextarea) {
      const monacoApi = await loadMonacoLazily();
      if (monacoApi?.editor) {
        cState.monacoInstance = monacoApi.editor.create(mountEl, {
          value: "",
          language: "plaintext",
          theme: "vs-dark",
          automaticLayout: true,
          lineNumbers: "on",
          autoIndent: "full",
          quickSuggestions: true,
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false
        });
        cState.monacoInstance.onDidChangeModelContent(() => saveCurrentDraft());
        $("codingFallbackTextarea")?.classList.add("rn-hidden");
        mountEl.classList.remove("rn-hidden");
      } else {
        cState.useFallbackTextarea = true;
        mountEl.classList.add("rn-hidden");
        $("codingFallbackTextarea")?.classList.remove("rn-hidden");
      }
    }

    // Retrieve dynamic compiler list from Worker /code/compilers
    try {
      const user = getAuthUser();
      const idToken = user ? await user.getIdToken() : "";
      const compRes = await fetchSupportedCompilers(idToken);
      cState.allCompilers = Array.isArray(compRes?.compilers) ? compRes.compilers : [];
      showCodingBanner(null, "");
    } catch (err) {
      cState.allCompilers = [];
      showCodingBanner(
        "warning",
        err?.message || "Unable to fetch supported compilers right now. Your progress is safe."
      );
    }

    renderQuestionTabsAndProblem();
    if (typeof onStateChange === "function") onStateChange();
  }

  function cleanup() {
    clearRetryCountdown();
    cState.isRunning = false;
    cState.isSubmitting = false;
  }

  return {
    openWorkspace,
    submitPreparedCodingQuestions,
    getPreparedResponses,
    getPreparedCount,
    cleanup,
    getSubmissionsCount: () => cState.submissionsByQ.size,
    getStateForTests: () => cState
  };
}
