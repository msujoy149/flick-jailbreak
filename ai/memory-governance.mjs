import { createHash } from "node:crypto";

const SECRET_PATTERNS = [
  { code: "private_key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i },
  { code: "bearer_token", pattern: /\bBearer\s+[A-Za-z0-9._~+\/-]{16,}/i },
  { code: "api_key_assignment", pattern: /\b(?:api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret)\s*[:=]\s*["']?[A-Za-z0-9._~+\/-]{16,}/i },
  { code: "password_assignment", pattern: /\b(?:password|passwd|pwd)\s*[:=]\s*[^\s,;]{8,}/i },
  { code: "cloud_access_key", pattern: /\bAKIA[0-9A-Z]{16}\b/ }
];

export function inspectMemoryContent(content) {
  if (typeof content !== "string") return { allowed: false, reasons: ["invalid_content"] };
  const reasons = SECRET_PATTERNS.filter(item => item.pattern.test(content)).map(item => item.code);
  return { allowed: reasons.length === 0, reasons };
}

export function hashMemoryContent(content) {
  if (typeof content !== "string") throw new TypeError("Memory content must be a string.");
  const normalized = content.normalize("NFKC").toLocaleLowerCase("en").replace(/\\s+/g, " ").trim();
  return createHash("sha256").update(normalized).digest("hex");
}

export function validateMemoryGovernance({ importance, confidence, expiresAt } = {}) {
  if (importance !== undefined && (!Number.isFinite(importance) || importance < 0 || importance > 1)) return "importance must be between 0 and 1.";
  if (confidence !== undefined && (!Number.isFinite(confidence) || confidence < 0 || confidence > 1)) return "confidence must be between 0 and 1.";
  if (expiresAt !== undefined && expiresAt !== null && (typeof expiresAt !== "string" || !Number.isFinite(Date.parse(expiresAt)))) return "expiresAt must be a valid ISO date or null.";
  return null;
}
