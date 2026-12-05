const DEFAULT_LIMITS = Object.freeze({ maxTasks: 40, maxAttempts: 2, taskTimeoutMs: 30000, maxOutputChars: 20000 });
export const AGENT_ROLES = Object.freeze(["planner", "researcher", "coder", "reviewer", "tester"]);
const bounded = (value, max) => { if (typeof value !== "string" || !value.trim() || value.length > max) throw new TypeError("Invalid bounded text."); return value.trim(); };
function normalize(agent) {
  if (!agent || !/^[a-z][a-z0-9-]{1,47}$/.test(agent.id ?? "") || !AGENT_ROLES.includes(agent.role) || typeof agent.run !== "function") throw new TypeError("Invalid agent registration.");
  const permissions = [...new Set(agent.permissions ?? [])];
  if (permissions.some(p => typeof p !== "string" || !/^[a-z][a-z0-9:_-]{1,63}$/.test(p))) throw new TypeError("Invalid agent permission.");
  return Object.freeze({ id: agent.id, role: agent.role, permissions: Object.freeze(permissions), run: agent.run });
}
function validate(tasks, registry, limits) {
  if (!Array.isArray(tasks) || !tasks.length || tasks.length > limits.maxTasks) throw new TypeError("Invalid task count.");
  const ids = new Set();
  const plan = tasks.map(task => {
    if (!task || !/^[a-zA-Z0-9_-]{1,64}$/.test(task.id ?? "") || ids.has(task.id)) throw new TypeError("Task ids must be unique and valid.");
    ids.add(task.id);
    const agent = registry.get(task.agentId); if (!agent) throw new TypeError("Unknown agent.");
    const dependsOn = [...new Set(task.dependsOn ?? [])], resources = [...new Set(task.resources ?? [])], requiredPermissions = [...new Set(task.requiredPermissions ?? [])];
    if (dependsOn.some(id => typeof id !== "string" || id === task.id)) throw new TypeError("Invalid dependency.");
    if (resources.some(key => typeof key !== "string" || !/^[a-zA-Z0-9._:/-]{1,120}$/.test(key))) throw new TypeError("Invalid resource key.");
    if (requiredPermissions.some(p => !agent.permissions.includes(p))) throw new Error("Agent is not granted a required permission.");
    return { id: task.id, agentId: agent.id, input: bounded(task.input, 8000), dependsOn, resources, requiredPermissions };
  });
  const byId = new Map(plan.map(t => [t.id, t]));
  for (const task of plan) if (task.dependsOn.some(id => !ids.has(id))) throw new TypeError("Missing task dependency.");
  const visiting = new Set(), visited = new Set();
  function visit(id) { if (visiting.has(id)) throw new TypeError("Dependency cycle detected."); if (visited.has(id)) return; visiting.add(id); for (const dep of byId.get(id).dependsOn) visit(dep); visiting.delete(id); visited.add(id); }
  for (const task of plan) visit(task.id);
  return plan;
}
export function createAgentOrchestrator({ agents = [], limits = {}, audit = () => {}, clock = () => new Date().toISOString() } = {}) {
  const config = { ...DEFAULT_LIMITS, ...limits };
  if (!Number.isInteger(config.maxTasks) || config.maxTasks < 1 || config.maxTasks > 200 || !Number.isInteger(config.maxAttempts) || config.maxAttempts < 1 || config.maxAttempts > 5 || !Number.isInteger(config.taskTimeoutMs) || config.taskTimeoutMs < 100 || config.taskTimeoutMs > 300000) throw new TypeError("Invalid orchestrator limits.");
  const registry = new Map();
  for (const raw of agents) { const agent = normalize(raw); if (registry.has(agent.id)) throw new TypeError("Duplicate agent."); registry.set(agent.id, agent); }
  async function runPlan({ tasks, signal, context = {}, allowedPermissions = [] } = {}) {
    const plan = validate(tasks, registry, config), allowed = new Set(allowedPermissions);
    const states = new Map(plan.map(t => [t.id, { status: "queued", attempts: 0 }])), outputs = new Map(), events = [];
    let cancelled = Boolean(signal?.aborted);
    const emit = (type, taskId, details = {}) => { const event = Object.freeze({ type, taskId: taskId ?? null, at: clock(), ...details }); events.push(event); try { audit(event); } catch {} };
    const onCancel = () => { cancelled = true; }; signal?.addEventListener("abort", onCancel, { once: true });
    emit("plan.started", null, { taskCount: plan.length });
    try {
      while ([...states.values()].some(s => s.status === "queued" || s.status === "running")) {
        if (cancelled) { for (const [id, s] of states) if (s.status === "queued") { s.status = "cancelled"; emit("task.cancelled", id); } break; }
        const task = plan.find(t => states.get(t.id).status === "queued" && t.dependsOn.every(id => states.get(id).status === "succeeded"));
        if (!task) { for (const [id, s] of states) if (s.status === "queued") { s.status = "blocked"; emit("task.blocked", id, { reason: "dependency_failed" }); } break; }
        const agent = registry.get(task.agentId), denied = task.requiredPermissions.filter(p => !allowed.has(p));
        if (denied.length) { states.get(task.id).status = "failed"; emit("task.failed", task.id, { code: "PERMISSION_DENIED", permissions: denied }); continue; }
        const state = states.get(task.id); state.status = "running"; emit("task.started", task.id, { agentId: agent.id, role: agent.role });
        while (state.attempts < config.maxAttempts && !cancelled) {
          state.attempts++; const controller = new AbortController(); const forwardAbort = () => controller.abort(signal?.reason);
          signal?.addEventListener("abort", forwardAbort, { once: true }); let timer;
          try {
            const execution = Promise.resolve().then(() => agent.run(Object.freeze({
              task: Object.freeze({ ...task }), context: Object.freeze({ ...context }),
              dependencies: Object.freeze(Object.fromEntries(task.dependsOn.map(id => [id, outputs.get(id)]))),
              messages: Object.freeze(events.filter(e => e.type === "agent.message").map(e => e.message)),
              signal: controller.signal,
              sendMessage: message => emit("agent.message", task.id, { agentId: agent.id, message: bounded(message, 2000) })
            })));
            const result = await Promise.race([execution, new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(Object.assign(new Error("Task timed out."), { code: "TASK_TIMEOUT" })); }, config.taskTimeoutMs); })]);
            const serialized = typeof result === "string" ? result : JSON.stringify(result);
            if (typeof serialized !== "string" || serialized.length > config.maxOutputChars) throw Object.assign(new Error("Output limit exceeded."), { code: "OUTPUT_LIMIT" });
            outputs.set(task.id, result); state.status = "succeeded"; emit("task.succeeded", task.id, { attempts: state.attempts }); break;
          } catch (cause) {
            const code = cause?.code === "TASK_TIMEOUT" ? "TASK_TIMEOUT" : cause?.code === "OUTPUT_LIMIT" ? "OUTPUT_LIMIT" : "AGENT_FAILED";
            emit("task.attempt_failed", task.id, { attempt: state.attempts, code });
            if (state.attempts >= config.maxAttempts) { state.status = "failed"; emit("task.failed", task.id, { code }); }
          } finally { clearTimeout(timer); signal?.removeEventListener("abort", forwardAbort); }
        }
        if (cancelled && state.status === "running") { state.status = "cancelled"; emit("task.cancelled", task.id); }
      }
    } finally { signal?.removeEventListener("abort", onCancel); emit("plan.finished", null, { status: [...states.values()].every(s => s.status === "succeeded") ? "succeeded" : "incomplete" }); }
    return Object.freeze({ status: [...states.values()].every(s => s.status === "succeeded") ? "succeeded" : "incomplete", tasks: Object.freeze(Object.fromEntries([...states].map(([id, s]) => [id, Object.freeze({ ...s })]))), outputs: Object.freeze(Object.fromEntries(outputs)), events: Object.freeze(events) });
  }
  return Object.freeze({ listAgents: () => [...registry.values()].map(({ run, ...a }) => Object.freeze({ ...a })), runPlan });
}
