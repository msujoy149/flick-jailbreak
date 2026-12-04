import { ProviderError, createRequestSignal, readJsonResponse, readSseEvents, requireApiKey, validateMessages } from "./shared.mjs";

export function createGeminiAdapter({ apiKey = process.env.GEMINI_API_KEY, baseUrl = "https://generativelanguage.googleapis.com/v1beta", fetchImpl = fetch, timeoutMs = 60_000 } = {}) {
  const provider = "gemini";
  function buildBody(request) {
    validateMessages(request.messages);
    if (!request.model) throw new ProviderError("MODEL_REQUIRED", "A Gemini model must be selected.", { provider, status: 400 });
    const system = request.messages.filter(m => m.role === "system").map(m => m.content).join("\n\n");
    const contents = request.messages.filter(m => m.role !== "system").map(m => ({
      role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }]
    }));
    return {
      contents, ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
      ...(Number.isInteger(request.maxOutputTokens) || Number.isFinite(request.temperature) ? {
        generationConfig: {
          ...(Number.isInteger(request.maxOutputTokens) ? { maxOutputTokens: request.maxOutputTokens } : {}),
          ...(Number.isFinite(request.temperature) ? { temperature: request.temperature } : {})
        }
      } : {})
    };
  }
  function headers() { return { "content-type": "application/json", "x-goog-api-key": requireApiKey(apiKey, provider) }; }
  function normalize(body, model) {
    const candidate = body.candidates?.[0], usage = body.usageMetadata;
    return {
      provider, model: body.modelVersion ?? model,
      text: candidate?.content?.parts?.filter(p => typeof p.text === "string").map(p => p.text).join("") ?? "",
      usage: usage ? { inputTokens: usage.promptTokenCount ?? null, outputTokens: usage.candidatesTokenCount ?? null } : null,
      finishReason: candidate?.finishReason ?? null, responseId: body.responseId ?? null
    };
  }
  return {
    id: provider, kind: "chat", capabilities: ["text", "streaming"],
    async complete(request) {
      const url = `${baseUrl.replace(/\/$/, "")}/models/${encodeURIComponent(request.model)}:generateContent`;
      const response = await fetchImpl(url, { method: "POST", headers: headers(), body: JSON.stringify(buildBody(request)), signal: createRequestSignal(request.signal, timeoutMs) });
      return normalize(await readJsonResponse(response, provider), request.model);
    },
    async *stream(request) {
      const url = `${baseUrl.replace(/\/$/, "")}/models/${encodeURIComponent(request.model)}:streamGenerateContent?alt=sse`;
      const response = await fetchImpl(url, { method: "POST", headers: headers(), body: JSON.stringify(buildBody(request)), signal: createRequestSignal(request.signal, timeoutMs) });
      if (!response.ok) await readJsonResponse(response, provider);
      for await (const event of readSseEvents(response, provider)) {
        if (event.done) return;
        const text = event.data?.candidates?.[0]?.content?.parts?.filter(p => typeof p.text === "string").map(p => p.text).join("") ?? "";
        if (text) yield { provider, model: request.model, text };
      }
    }
  };
}
