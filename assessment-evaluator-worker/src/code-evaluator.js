/**
 * Authoritative coding submission grading and redaction module.
 * - Validates language permissions against active provider compilers & admin allowlist.
 * - Calculates weighted marks from public sampleCases + private hiddenCases.
 * - Strictly redacts ALL hidden test inputs and expected outputs from client responses.
 */

function normalizeTestCaseItem(tc, hidden) {
  if (!tc || typeof tc !== "object") return null;
  const input = String(tc.input ?? "");
  const expectedOutput = String(tc.expectedOutput ?? tc.expected_output ?? "");
  const weight = typeof tc.weight === "number" && Number.isFinite(tc.weight) && tc.weight > 0 ? tc.weight : 1;
  return { input, expectedOutput, hidden: Boolean(hidden), weight };
}

export function buildCombinedTestCases(questionDoc, keyDoc, { includeHidden = true } = {}) {
  const publicRaw = Array.isArray(questionDoc?.sampleCases) ? questionDoc.sampleCases : [];
  const sampleCases = publicRaw.map((tc) => normalizeTestCaseItem(tc, false)).filter(Boolean);

  if (!includeHidden) {
    return { tests: sampleCases, sampleCount: sampleCases.length, hiddenCount: 0 };
  }

  const hiddenRaw = Array.isArray(keyDoc?.hiddenCases) ? keyDoc.hiddenCases : [];
  const hiddenCases = hiddenRaw.map((tc) => normalizeTestCaseItem(tc, true)).filter(Boolean);

  return {
    tests: [...sampleCases, ...hiddenCases],
    sampleCount: sampleCases.length,
    hiddenCount: hiddenCases.length
  };
}

/**
 * Validates that a chosen compiler is available on OnlineCompiler.io and permitted by the coding question.
 */
export function validateSelectedCompiler(compilerId, availableCompilersById, questionDoc) {
  const cleanId = String(compilerId || "").trim();
  if (!cleanId) {
    return { valid: false, error: "Please select a programming language compiler." };
  }
  const providerCompiler = availableCompilersById?.get?.(cleanId);
  if (!providerCompiler) {
    return { valid: false, error: `Selected compiler "${cleanId}" is not available in the execution service.` };
  }
  const allowed = Array.isArray(questionDoc?.allowedCompilers)
    ? questionDoc.allowedCompilers.map((c) => String(c || "").trim()).filter(Boolean)
    : [];
  if (allowed.length > 0 && !allowed.includes(cleanId)) {
    return { valid: false, error: `Compiler "${cleanId}" is not permitted for this coding problem.` };
  }
  return { valid: true, compiler: providerCompiler };
}

function classifyOutcomeStatus(verdictStr, passedCount, totalCases, compileOutput, stderr, timedOut) {
  if (compileOutput || /compil/i.test(String(verdictStr || ""))) return "Compilation Error";
  if (timedOut || /time\s*limit|tle|timeout/i.test(String(verdictStr || ""))) return "Time Limit Exceeded";
  if (/runtime/i.test(String(verdictStr || "")) || (stderr && passedCount === 0)) return "Runtime Error";
  if (totalCases > 0 && passedCount === totalCases) return "Accepted";
  if (passedCount > 0) return "Partial";
  return "Wrong Answer";
}

/**
 * Normalizes raw OnlineCompiler.io `/api/run-tests/` response against server-known test definitions
 * and strips ALL hidden test inputs/expected outputs before storing or returning to clients.
 */
export function scoreAndSanitizeTestResults(providerResponse, testDefinitions, maxQuestionMarks = 10) {
  const rawResults = Array.isArray(providerResponse?.results)
    ? providerResponse.results
    : Array.isArray(providerResponse?.tests)
      ? providerResponse.tests
      : Array.isArray(providerResponse?.test_results)
        ? providerResponse.test_results
        : [];

  let passedCount = 0;
  let totalWeight = 0;
  let passedWeight = 0;
  let hiddenPassedCount = 0;
  let hiddenTotalCount = 0;
  let maxTimeSec = 0;
  let maxMemoryKb = 0;
  let anyTimedOut = false;
  let firstCompileOutput = String(
    providerResponse?.compile_error ?? providerResponse?.compile_output ?? ""
  ).trim();
  let firstStderr = String(providerResponse?.error ?? providerResponse?.stderr ?? "").trim();

  const sampleResults = [];

  for (let i = 0; i < testDefinitions.length; i++) {
    const def = testDefinitions[i];
    const r = rawResults[i] || {};
    const statusStr = String(r.status ?? r.verdict ?? "");
    const passed =
      typeof r.passed === "boolean"
        ? r.passed
        : /pass|accept|ok|success/i.test(statusStr) && !/wrong|fail|error|tle/i.test(statusStr);

    const timeSec = typeof r.time === "number" ? r.time : Number(r.time || 0) || 0;
    const memoryKb = typeof r.memory === "number" ? r.memory : Number(r.memory || 0) || 0;
    if (timeSec > maxTimeSec) maxTimeSec = timeSec;
    if (memoryKb > maxMemoryKb) maxMemoryKb = memoryKb;

    if (/time\s*limit|tle|timeout/i.test(statusStr)) anyTimedOut = true;
    if (!firstCompileOutput && (r.compile_error || r.compile_output)) {
      firstCompileOutput = String(r.compile_error || r.compile_output).trim();
    }
    if (!firstStderr && (r.error || r.stderr)) {
      firstStderr = String(r.error || r.stderr).trim();
    }

    totalWeight += def.weight;
    if (passed) {
      passedCount += 1;
      passedWeight += def.weight;
    }

    if (def.hidden) {
      hiddenTotalCount += 1;
      if (passed) hiddenPassedCount += 1;
    } else {
      sampleResults.push({
        testNumber: sampleResults.length + 1,
        passed,
        status: statusStr || (passed ? "Passed" : "Wrong Answer"),
        input: def.input,
        expectedOutput: def.expectedOutput,
        actualOutput: String(r.output ?? r.stdout ?? ""),
        error: String(r.error ?? r.stderr ?? ""),
        timeSec,
        memoryKb
      });
    }
  }

  const totalCases = testDefinitions.length;
  const maxScore = typeof maxQuestionMarks === "number" && maxQuestionMarks > 0 ? maxQuestionMarks : 10;
  const earnedScore = totalWeight > 0 ? Math.round(((passedWeight / totalWeight) * maxScore) * 100) / 100 : 0;

  const overallStatus = classifyOutcomeStatus(
    providerResponse?.verdict ?? providerResponse?.status,
    passedCount,
    totalCases,
    firstCompileOutput,
    firstStderr,
    anyTimedOut
  );

  return {
    status: overallStatus,
    passedCount,
    totalCases,
    failedCount: Math.max(0, totalCases - passedCount),
    hiddenPassedCount,
    hiddenTotalCount,
    score: earnedScore,
    maxScore,
    executionTimeSec: Math.round(maxTimeSec * 1000) / 1000,
    memoryKb: Math.round(maxMemoryKb),
    compileOutput: firstCompileOutput,
    stderr: firstStderr,
    sampleResults
  };
}
