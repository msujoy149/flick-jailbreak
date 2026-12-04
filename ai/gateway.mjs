import { ProviderError, validateMessages } from "./shared.mjs";

const CHAT_PROVIDER_IDS = new Set(["openai", "gemini", "anthropic"]);

export function createAiGateway({ providers = {}, defaultProvider = null, fallbackOrder = [] } = {}) {
  for (const [id, adapter] of Object.entries(providers)) {
    if (!CHAT_PROVIDER_IDS.has(id) && id !== "mock") throw new TypeError(`Unsupported chat provider: ${id}`);
    if (!adapter || adapter.kind !== "chat" || typeof adapter.complete !== "function" || typeof adapter.stream !== "function") {
      throw new TypeError(`Chat provider ${id} must implement kind=chat, complete(), and stream().`);
    }
  }
  function resolve(request) {
    const id = request.provider ?? defaultProvider;
    if (!id) throw new ProviderError("PROVIDER_REQUIRED", "Select an AI provider before sending a chat request.", { status: 400 });
    if (!providers[id]) throw new ProviderError("PROVIDER_UNAVAILABLE", `The ${id} provider is not configured.`, { provider: id, status: 503 });
    return { id, adapter: providers[id] };
  }
  return {
    async complete(request) {
      validateMessages(request.messages);
      const selected = resolve(request);
      const attempts = [selected, ...(request.allowFallback
        ? fallbackOrder.filter(id => id !== selected.id && providers[id]).map(id => ({ id, adapter: providers[id] })) : [])];
      let lastError;
      for (const candidate of attempts) {
        try {
          const result = await candidate.adapter.complete({ ...request, provider: candidate.id });
          return { ...result, provider: candidate.id, fallbackUsed: candidate.id !== selected.id };
        } catch (error) {
          lastError = error;
          if (!request.allowFallback || !error.retryable) throw error;
        }
      }
      throw lastError;
    },
    async *stream(request) {
      validateMessages(request.messages);
      const { id, adapter } = resolve(request);
      // Do not silently switch provider after a partial streamed response.
      yield* adapter.stream({ ...request, provider: id });
    },
    listProviders() {
      return Object.entries(providers).map(([id, adapter]) => ({ id, capabilities: adapter.capabilities ?? [] }));
    }
  };
}

export function createConfiguredAiGateway({ env = process.env, fetchImpl = fetch, defaultProvider = env.AI_DEFAULT_PROVIDER ?? null } = {}) {
  const providers = {};
  if (env.OPENAI_API_KEY) providers.openai = lazy(() => import("./openai-adapter.mjs").then(m => m.createOpenAIAdapter({ apiKey: env.OPENAI_API_KEY, fetchImpl })));
  if (env.GEMINI_API_KEY) providers.gemini = lazy(() => import("./gemini-adapter.mjs").then(m => m.createGeminiAdapter({ apiKey: env.GEMINI_API_KEY, fetchImpl })));
  if (env.ANTHROPIC_API_KEY) providers.anthropic = lazy(() => import("./anthropic-adapter.mjs").then(m => m.createAnthropicAdapter({ apiKey: env.ANTHROPIC_API_KEY, fetchImpl })));
  return createAiGateway({ providers, defaultProvider });
}

function lazy(load) {
  let instance;
  async function get() { instance ??= await load(); return instance; }
  return {
    kind: "chat", capabilities: ["text", "streaming"],
    async complete(request) { return (await get()).complete(request); },
    async *stream(request) { yield* (await get()).stream(request); }
  };
}
