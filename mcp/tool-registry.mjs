const TOOL_NAME = /^[a-z][a-z0-9_.-]{1,63}$/;
const PERMISSION = /^[a-z][a-z0-9:_-]{1,63}$/;

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}
function validateSchemaShape(schema) {
  if (!schema || typeof schema !== "object" || Array.isArray(schema) || schema.type !== "object") throw new TypeError("MCP tool inputSchema must be a JSON object schema.");
  if (schema.properties !== undefined && (!schema.properties || typeof schema.properties !== "object" || Array.isArray(schema.properties))) throw new TypeError("Invalid inputSchema properties.");
  if (schema.required !== undefined && (!Array.isArray(schema.required) || schema.required.some(key => typeof key !== "string"))) throw new TypeError("Invalid inputSchema required list.");
}
function validateArguments(args, schema) {
  if (!args || typeof args !== "object" || Array.isArray(args)) throw Object.assign(new Error("Tool arguments must be an object."), { code:"INVALID_ARGUMENTS" });
  const properties = schema.properties ?? {};
  for (const key of Object.keys(args)) if (!Object.hasOwn(properties,key)) throw Object.assign(new Error("Unknown tool argument."), { code:"INVALID_ARGUMENTS" });
  for (const key of schema.required ?? []) if (!Object.hasOwn(args,key)) throw Object.assign(new Error("Missing required tool argument."), { code:"INVALID_ARGUMENTS" });
  for (const [key,value] of Object.entries(args)) {
    const expected = properties[key]?.type;
    if (expected === "string" && typeof value !== "string" || expected === "boolean" && typeof value !== "boolean" || expected === "number" && typeof value !== "number" || expected === "integer" && !Number.isInteger(value) || expected === "object" && (!value || typeof value !== "object" || Array.isArray(value)) || expected === "array" && !Array.isArray(value)) throw Object.assign(new Error("Tool argument has an invalid type."), { code:"INVALID_ARGUMENTS" });
  }
}
export function createMcpToolRegistry({ audit = () => {}, maxResultBytes = 64000 } = {}) {
  if (!Number.isInteger(maxResultBytes) || maxResultBytes < 256 || maxResultBytes > 1_000_000) throw new TypeError("Invalid MCP result size limit.");
  const tools = new Map();
  function register(tool) {
    if (!tool || !TOOL_NAME.test(tool.name ?? "") || tools.has(tool.name) || typeof tool.description !== "string" || !tool.description.trim() || typeof tool.handler !== "function") throw new TypeError("Invalid or duplicate MCP tool.");
    validateSchemaShape(tool.inputSchema);
    const permissions = [...new Set(tool.permissions ?? [])];
    if (permissions.some(p => typeof p !== "string" || !PERMISSION.test(p))) throw new TypeError("Invalid MCP permission.");
    tools.set(tool.name, Object.freeze({ name:tool.name, description:tool.description, inputSchema:cloneJson(tool.inputSchema), permissions:Object.freeze(permissions), handler:tool.handler }));
  }
  function listTools() {
    return [...tools.values()].map(({ handler, ...tool }) => cloneJson(tool));
  }
  async function callTool({ name, arguments:args = {}, grantedPermissions = [], signal } = {}) {
    if (signal?.aborted) throw Object.assign(new Error("Tool call cancelled."), { code:"TOOL_CANCELLED" });
    const tool = tools.get(name);
    if (!tool) throw Object.assign(new Error("Unknown MCP tool."), { code:"TOOL_NOT_FOUND" });
    const granted = new Set(grantedPermissions);
    const denied = tool.permissions.filter(permission => !granted.has(permission));
    if (denied.length) {
      try { audit({ type:"mcp.tool_denied", name, permissions:denied }); } catch {}
      throw Object.assign(new Error("MCP tool permission denied."), { code:"PERMISSION_DENIED" });
    }
    validateArguments(args, tool.inputSchema);
    try {
      const result = await tool.handler(Object.freeze({ ...args }), Object.freeze({ signal }));
      const encoded = JSON.stringify(result);
      if (typeof encoded !== "string" || Buffer.byteLength(encoded) > maxResultBytes) throw Object.assign(new Error("MCP tool result exceeds limit."), { code:"RESULT_TOO_LARGE" });
      try { audit({ type:"mcp.tool_succeeded", name }); } catch {}
      return Object.freeze({ content:[{ type:"text", text:encoded }] });
    } catch (cause) {
      const code = ["RESULT_TOO_LARGE","TOOL_CANCELLED"].includes(cause?.code) ? cause.code : "TOOL_EXECUTION_FAILED";
      try { audit({ type:"mcp.tool_failed", name, code }); } catch {}
      throw Object.assign(new Error("MCP tool execution failed."), { code });
    }
  }
  return Object.freeze({ register, listTools, callTool, get size(){ return tools.size; } });
}
