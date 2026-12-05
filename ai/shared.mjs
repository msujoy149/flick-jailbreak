export class ProviderError extends Error {
  constructor(code, message, { provider = null, status = 502, retryable = false, cause } = {}) {
    super(message, { cause });
    this.name = "ProviderError";
    this.code = code;
    this.provider = provider;
    this.status = status;
    this.retryable = retryable;
  }
}

export function requireApiKey(apiKey, provider) {
  if (typeof apiKey !== "string" || !apiKey.trim()) {
    throw new ProviderError("PROVIDER_NOT_CONFIGURED", `${provider} API credentials are not configured.`, { provider, status: 503 });
  }
  return apiKey.trim();
}

export function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 100) {
    throw new ProviderError("INVALID_REQUEST", "messages must contain between 1 and 100 entries.", { status: 400 });
  }
  for (const message of messages) {
    if (!message || !["system", "user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" || !message.content.trim()) {
      throw new ProviderError("INVALID_REQUEST", "Each message requires a supported role and non-empty text content.", { status: 400 });
    }
    if (message.content.length > 100_000) {
      throw new ProviderError("INVALID_REQUEST", "A message exceeds the 100,000-character limit.", { status: 413 });
    }
  }
  return messages;
}

export async function readJsonResponse(response, provider) {
  const text = await response.text();
  let body = {};
  try { body = text ? JSON.parse(text) : {}; }
  catch { throw new ProviderError("PROVIDER_INVALID_RESPONSE", `${provider} returned invalid JSON.`, { provider }); }
  if (!response.ok) {
    const status = response.status;
    const retryable = status === 408 || status === 429 || status >= 500;
    const code = status === 401 || status === 403 ? "PROVIDER_AUTH_FAILED" : status === 429 ? "PROVIDER_RATE_LIMITED" : "PROVIDER_REQUEST_FAILED";
    const safeMessage = status === 401 || status === 403
      ? provider + " credentials were rejected."
      : status === 429 ? provider + " rate limit reached."
      : status >= 500 ? provider + " service is temporarily unavailable."
      : provider + " rejected the request (HTTP " + status + ").";
    throw new ProviderError(code, safeMessage, {
      provider, status: status === 429 ? 429 : status >= 500 || status === 408 ? 502 : status === 401 || status === 403 ? 503 : 400, retryable
    });
  }
  return body;
}

export function createRequestSignal(signal, timeoutMs = 60_000) {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  return signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
}

export async function* readSseEvents(response, provider) {
  if (!response.body) throw new ProviderError("PROVIDER_EMPTY_STREAM", `${provider} returned an empty stream.`, { provider });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let match;
      while ((match = /\r?\n\r?\n/.exec(buffer))) {
        const block = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        const event = parseSseBlock(block);
        if (event) yield event;
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      const event = parseSseBlock(buffer);
      if (event) yield event;
    }
  } catch (cause) {
    if (cause instanceof ProviderError) throw cause;
    throw new ProviderError("PROVIDER_STREAM_FAILED", `${provider} stream interrupted.`, { provider, retryable: true, cause });
  } finally {
    reader.releaseLock();
  }
}

function parseSseBlock(block) {
  const data = block.split(/\r?\n/).filter(line => line.startsWith("data:"))
    .map(line => line.slice(5).trimStart()).join("\n");
  if (!data) return null;
  if (data === "[DONE]") return { done: true };
  try { return { data: JSON.parse(data) }; } catch { return null; }
}
