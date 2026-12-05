import { randomUUID } from "node:crypto";

const DEFAULT_LIMITS = Object.freeze({
  wallTimeMs: 5000,
  memoryMb: 128,
  cpuMs: 4000,
  outputBytes: 65536,
  sourceBytes: 128000
});
const LANGUAGES = Object.freeze(["javascript", "python"]);
const MAX_LIMITS = Object.freeze({ wallTimeMs: 30000, memoryMb: 512, cpuMs: 25000, outputBytes: 262144, sourceBytes: 512000 });
const PERMISSION = "sandbox:execute";

function validateLimits(input = {}) {
  const limits = { ...DEFAULT_LIMITS, ...input };
  for (const [key, maximum] of Object.entries(MAX_LIMITS)) {
    if (!Number.isInteger(limits[key]) || limits[key] < 1 || limits[key] > maximum) throw new TypeError("Invalid sandbox resource limit: " + key);
  }
  if (limits.cpuMs > limits.wallTimeMs) throw new TypeError("CPU limit cannot exceed wall-time limit.");
  return Object.freeze(limits);
}
function validateSource(language, source, maxBytes) {
  if (!LANGUAGES.includes(language)) throw Object.assign(new Error("Unsupported execution language."), { code: "LANGUAGE_NOT_ALLOWED" });
  if (typeof source !== "string" || !source.trim() || Buffer.byteLength(source, "utf8") > maxBytes) throw Object.assign(new Error("Source is empty or exceeds the configured limit."), { code: "INVALID_SOURCE" });
  return source;
}
function boundedOutput(value, maxBytes) {
  const text = typeof value === "string" ? value : "";
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes > maxBytes) throw Object.assign(new Error("Sandbox executor violated the output limit."), { code: "EXECUTOR_OUTPUT_LIMIT" });
  return text;
}

export function createCodeSandbox({ executor = null, audit = () => {}, limits = {}, clock = () => new Date().toISOString() } = {}) {
  const configuredLimits = validateLimits({ ...DEFAULT_LIMITS, ...limits });
  const active = new Map();
  const emit = (type, executionId, details = {}) => {
    try { audit(Object.freeze({ type, executionId, at: clock(), ...details })); } catch { /* audit sink cannot change execution state */ }
  };

  async function execute({ language, source, permissions = [], signal } = {}) {
    const granted = new Set(permissions);
    if (!granted.has(PERMISSION)) throw Object.assign(new Error("Execution permission is required."), { code: "PERMISSION_DENIED" });
    if (!executor || typeof executor.execute !== "function" || typeof executor.cancel !== "function") throw Object.assign(new Error("An externally isolated sandbox executor is not configured."), { code: "SANDBOX_UNAVAILABLE" });
    if (signal?.aborted) throw Object.assign(new Error("Execution was cancelled before it started."), { code: "EXECUTION_CANCELLED" });
    const input = validateSource(language, source, configuredLimits.sourceBytes);
    const executionId = randomUUID();
    const controller = new AbortController();
    const record = { controller, startedAt: Date.now(), cancelRequested: false };
    active.set(executionId, record);
    const onAbort = () => { record.cancelRequested = true; controller.abort(signal?.reason); };
    signal?.addEventListener("abort", onAbort, { once: true });
    const policy = Object.freeze({
      network: "disabled",
      filesystem: "ephemeral-workspace-only",
      processSpawn: false,
      environment: "empty",
      stdin: "closed",
      limits: configuredLimits
    });
    emit("sandbox.execution_started", executionId, { language, limits: configuredLimits });
    let timer;
    try {
      const result = await Promise.race([
        Promise.resolve().then(() => executor.execute(Object.freeze({
          executionId, language, source: input, policy, signal: controller.signal
        }))),
        new Promise((_, reject) => {
          timer = setTimeout(() => {
            record.cancelRequested = true;
            controller.abort();
            reject(Object.assign(new Error("Sandbox execution exceeded its wall-time limit."), { code: "EXECUTION_TIMEOUT" }));
          }, configuredLimits.wallTimeMs);
        })
      ]);
      if (!result || !Number.isInteger(result.exitCode) || !Number.isFinite(result.durationMs) || result.durationMs < 0) throw Object.assign(new Error("Sandbox executor returned an invalid result."), { code: "INVALID_EXECUTOR_RESULT" });
      const stdout = boundedOutput(result.stdout, configuredLimits.outputBytes);
      const stderr = boundedOutput(result.stderr, configuredLimits.outputBytes);
      if (record.cancelRequested) throw Object.assign(new Error("Execution was cancelled."), { code: "EXECUTION_CANCELLED" });
      const response = Object.freeze({ executionId, status: result.exitCode === 0 ? "succeeded" : "failed", exitCode: result.exitCode, stdout, stderr, durationMs: result.durationMs });
      emit("sandbox.execution_finished", executionId, { status: response.status, exitCode: response.exitCode, durationMs: response.durationMs });
      return response;
    } catch (cause) {
      const code = ["EXECUTION_TIMEOUT", "EXECUTION_CANCELLED", "EXECUTOR_OUTPUT_LIMIT", "INVALID_EXECUTOR_RESULT"].includes(cause?.code) ? cause.code : "EXECUTION_FAILED";
      emit("sandbox.execution_failed", executionId, { code });
      throw Object.assign(new Error(cause?.message || "Sandbox execution failed."), { code });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      active.delete(executionId);
      if (record.cancelRequested) {
        try { await executor.cancel(executionId); } catch { /* cancellation is best effort; executor owns process teardown guarantees */ }
      }
    }
  }

  return Object.freeze({
    execute,
    get activeCount() { return active.size; },
    supportedLanguages: LANGUAGES,
    limits: configuredLimits
  });
}
