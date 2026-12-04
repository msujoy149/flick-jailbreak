const DEFAULT_MODEL = "text-embedding-3-small";
const DIMENSIONS = 1536;

/** Backend-only OpenAI-compatible embedding client. */
export function createOpenAIEmbeddingService({ apiKey, model = DEFAULT_MODEL, baseUrl = "https://api.openai.com/v1", fetchImpl = fetch, timeoutMs = 15000 } = {}) {
  if (typeof apiKey !== "string" || !apiKey.trim()) throw new TypeError("An embedding API key is required.");
  return {
    model,
    dimensions: DIMENSIONS,
    async embed(input) {
      if (typeof input !== "string" || !input.trim() || input.length > 12000) throw new TypeError("Embedding input must contain 1-12000 characters.");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetchImpl((baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl) + "/embeddings", {
          method: "POST",
          headers: { authorization: "Bearer " + apiKey, "content-type": "application/json" },
          body: JSON.stringify({ model, input: input.trim(), dimensions: DIMENSIONS, encoding_format: "float" }),
          signal: controller.signal
        });
        if (!response.ok) throw Object.assign(new Error("Embedding provider request failed."), { code: "EMBEDDING_PROVIDER_ERROR", status: 502 });
        const payload = await response.json();
        const vector = payload?.data?.[0]?.embedding;
        if (!Array.isArray(vector) || vector.length !== DIMENSIONS || vector.some(value => !Number.isFinite(value))) {
          throw Object.assign(new Error("Embedding provider returned an invalid vector."), { code: "EMBEDDING_RESPONSE_INVALID", status: 502 });
        }
        return vector;
      } finally {
        clearTimeout(timer);
      }
    }
  };
}

export function createConfiguredEmbeddingService({ env = process.env, fetchImpl = fetch } = {}) {
  if (!env.OPENAI_API_KEY) return null;
  return createOpenAIEmbeddingService({
    apiKey: env.OPENAI_API_KEY,
    model: env.MEMORY_EMBEDDING_MODEL ?? DEFAULT_MODEL,
    baseUrl: env.OPENAI_BASE_URL ?? "https://api.openai.com/v1",
    fetchImpl
  });
}
