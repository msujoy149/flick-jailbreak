const platforms = [
  { id:"chatgpt", name:"ChatGPT", format:"openai-agent-skill-zip", install:"manual-upload", activation:"host-managed", mcp:"host-dependent", status:"package-generated", liveVerified:false },
  { id:"codex", name:"OpenAI Codex", format:"agents-skills-v1", install:"workspace-copy", activation:"host-managed", mcp:"host-dependent", status:"package-generated", liveVerified:false },
  { id:"gemini-app", name:"Gemini Apps", format:"gemini-app-skills-md", install:"host-managed", activation:"host-managed", mcp:"not-verified", status:"package-generated", liveVerified:false },
  { id:"gemini-cli", name:"Gemini CLI", format:"gemini-cli-agent-skills-v1", install:"workspace-copy", activation:"host-managed", mcp:"host-dependent", status:"package-generated", liveVerified:false },
  { id:"google-ai-studio", name:"Google AI Studio", format:"google-ai-studio-prompt-pack", install:"project-reference", activation:"manual-context", mcp:"not-verified", status:"reference-pack-generated", liveVerified:false },
  { id:"claude", name:"Claude", format:"anthropic-custom-skill-zip", install:"manual-upload", activation:"host-managed", mcp:"host-dependent", status:"package-generated", liveVerified:false },
  { id:"claude-code", name:"Claude Code", format:"claude-agent-skills-v1", install:"workspace-copy", activation:"host-managed", mcp:"host-dependent", status:"package-generated", liveVerified:false },
  { id:"antigravity", name:"Google Antigravity", format:"antigravity-agent-skills-v1", install:"workspace-copy", activation:"host-managed", mcp:"host-dependent", status:"package-generated", liveVerified:false },
  { id:"muse-code", name:"Meta Muse Code", format:"agents-skills-v1", install:"workspace-copy", activation:"host-managed", mcp:"host-dependent", status:"package-generated", liveVerified:false },
  { id:"muse-app", name:"Meta Muse", format:"none-confirmed", install:"unsupported-unverified", activation:"unsupported-unverified", mcp:"not-verified", status:"specified-only", liveVerified:false }
];

export const PLATFORM_ADAPTERS = Object.freeze(platforms.map(item => Object.freeze({ ...item })));
export const ADAPTER_VERIFICATION_STATES = Object.freeze(["specified-only","package-generated","mock-verified","live-verified","unsupported-unverified"]);

export function listPlatformAdapters() {
  return PLATFORM_ADAPTERS.map(adapter => ({ ...adapter }));
}
export function getPlatformAdapter(id) {
  const adapter = PLATFORM_ADAPTERS.find(item => item.id === id);
  return adapter ? { ...adapter } : null;
}
export function assertAdapterCapability(id, capability) {
  const adapter = PLATFORM_ADAPTERS.find(item => item.id === id);
  if (!adapter) return { supported:false, reason:"unknown-platform" };
  if (capability === "live-install") return { supported:adapter.liveVerified, reason:adapter.liveVerified ? null : "live-verification-required" };
  if (capability === "mcp") return { supported:adapter.mcp === "host-dependent", reason:adapter.mcp === "host-dependent" ? "host-configuration-required" : "mcp-not-verified" };
  if (capability === "skill-package") return { supported:adapter.status === "package-generated", reason:adapter.status === "package-generated" ? null : "no-confirmed-skill-package" };
  return { supported:false, reason:"capability-not-defined" };
}
