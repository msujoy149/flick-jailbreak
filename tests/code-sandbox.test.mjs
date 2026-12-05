import test from "node:test";
import assert from "node:assert/strict";
import { createCodeSandbox } from "../execution/code-sandbox.mjs";

const permission = ["sandbox:execute"];
const executor = (run = async () => ({ exitCode: 0, stdout: "ok", stderr: "", durationMs: 12 })) => ({
  execute: run,
  cancel: async () => {}
});

test("fails closed without an isolated executor", async () => {
  const sandbox = createCodeSandbox();
  await assert.rejects(sandbox.execute({ language: "javascript", source: "1+1", permissions: permission }), { code: "SANDBOX_UNAVAILABLE" });
});

test("requires explicit permission and rejects unsupported languages", async () => {
  const sandbox = createCodeSandbox({ executor: executor() });
  await assert.rejects(sandbox.execute({ language: "javascript", source: "1", permissions: [] }), { code: "PERMISSION_DENIED" });
  await assert.rejects(sandbox.execute({ language: "bash", source: "echo unsafe", permissions: permission }), { code: "LANGUAGE_NOT_ALLOWED" });
});

test("passes restrictive execution policy and bounded resources to executor", async () => {
  let received;
  const sandbox = createCodeSandbox({ executor: executor(async input => { received = input; return { exitCode: 0, stdout: "42", stderr: "", durationMs: 3 }; }) });
  const result = await sandbox.execute({ language: "javascript", source: "console.log(42)", permissions: permission });
  assert.equal(result.status, "succeeded");
  assert.equal(received.policy.network, "disabled");
  assert.equal(received.policy.processSpawn, false);
  assert.equal(received.policy.environment, "empty");
  assert.equal(received.policy.filesystem, "ephemeral-workspace-only");
  assert.equal(received.source, "console.log(42)");
});

test("bounds source, output and configurable resource ceilings", async () => {
  const sandbox = createCodeSandbox({ executor: executor(async () => ({ exitCode: 0, stdout: "12345", stderr: "", durationMs: 1 })), limits: { sourceBytes: 10, outputBytes: 4 } });
  await assert.rejects(sandbox.execute({ language: "javascript", source: "01234567890", permissions: permission }), { code: "INVALID_SOURCE" });
  await assert.rejects(sandbox.execute({ language: "javascript", source: "1", permissions: permission }), { code: "EXECUTOR_OUTPUT_LIMIT" });
  assert.throws(() => createCodeSandbox({ limits: { memoryMb: 9999 } }), /Invalid sandbox resource limit/);
});

test("times out, requests executor cancellation and records redacted audit events", async () => {
  let cancelled = 0; const events = [];
  const sandbox = createCodeSandbox({
    executor: { execute: () => new Promise(() => {}), cancel: async () => { cancelled++; } },
    limits: { wallTimeMs: 100, cpuMs: 50 }, audit: event => events.push(event)
  });
  await assert.rejects(sandbox.execute({ language: "python", source: "print(1)", permissions: permission }), { code: "EXECUTION_TIMEOUT" });
  assert.equal(cancelled, 1);
  assert.ok(events.some(event => event.type === "sandbox.execution_failed" && event.code === "EXECUTION_TIMEOUT"));
  assert.equal(JSON.stringify(events).includes("print(1)"), false);
});

test("rejects already-aborted requests before execution", async () => {
  const controller = new AbortController(); controller.abort();
  const sandbox = createCodeSandbox({ executor: executor() });
  await assert.rejects(sandbox.execute({ language: "javascript", source: "1", permissions: permission, signal: controller.signal }), { code: "EXECUTION_CANCELLED" });
});
