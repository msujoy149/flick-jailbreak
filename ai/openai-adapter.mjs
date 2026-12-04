import { ProviderError, createRequestSignal, readJsonResponse, readSseEvents, requireApiKey, validateMessages } from "./shared.mjs";

export function createOpenAIAdapter({ apiKey = process.env.OPENAI_API_KEY, baseUrl = "https://api.openai.com/v1", fetchImpl = fetch, timeoutMs = 60_000 } = {}) {
  const provider = "openai";
  const endpoint = `${baseUrl.replace(/\/$/, "")}/chat/completions`;
  function makePayload(request, stream = false) {
    validateMessages(request.messages);
    if (!request.model) throw new ProviderError("MODEL_REQUIRED", "An OpenAI model must be selected.", { provider, status: 400 });
    return {
      model: request.model, messages: request.messages, stream,
      ...(Number.isInteger(request.maxOutputTokens) ? { max_completion_tokens: request.maxOutputTokens } : {}),
      ...(Number.isFinite(request.temperature) ? { temperature: request.temperature } : {})
    };
  }
  function headers() { return { authorization: `Bearer ${requireApiKey(apiKey, provider)}`, "content-type": "application/json" }; }
  return {
    id: provider, kind: "chat", capabilities: ["text", "streaming"],
    async complete(request) {
      const response = await fetchImpl(endpoint, { method: "POST", headers: headers(), body: JSON.stringify(makePayload(request)), signal: createRequestSignal(request.signal, timeoutMs) });
      const body = await readJsonResponse(response, provider);
      const choice = body.choices?.[0];
      return {
        provider, model: body.model ?? request.model, text: typeof choice?.message?.content === "string" ? choice.message.content : "",
        usage: body.usage ? { inputTokens: body.usage.prompt_tokens ?? null, outputTokens: body.usage.completion_tokens ?? null } : null,
        finishReason: choice?.finish_reason ?? null, responseId: body.id ?? null
      };
    },
    async *stream(request) {
      const response = await fetchImpl(endpoint, { method: "POST", headers: headers(), body: JSON.stringify(makePayload(request, true)), signal: createRequestSignal(request.signal, timeoutMs) });
      if (!response.ok) { await readJsonResponse(response, provider); }
      for await (const event of readSseEvents(response, provider)) {
        if (event.done) return;
        const text = event.data?.choices?.[0]?.delta?.content;
        if (typeof text === "string" && text) yield { provider, model: request.model, text };
      }
    }
  };
}
