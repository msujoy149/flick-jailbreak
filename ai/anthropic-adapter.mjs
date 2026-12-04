import { ProviderError, createRequestSignal, readJsonResponse, readSseEvents, requireApiKey, validateMessages } from "./shared.mjs";

export function createAnthropicAdapter({ apiKey = process.env.ANTHROPIC_API_KEY, baseUrl = "https://api.anthropic.com", apiVersion = "2023-06-01", fetchImpl = fetch, timeoutMs = 60_000 } = {}) {
  const provider = "anthropic";
  function buildBody(request, stream = false) {
    validateMessages(request.messages);
    if (!request.model) throw new ProviderError("MODEL_REQUIRED", "A Claude model must be selected.", { provider, status: 400 });
    const system = request.messages.filter(m => m.role === "system").map(m => m.content).join("\n\n");
    return {
      model: request.model, max_tokens: request.maxOutputTokens ?? 1024,
      messages: request.messages.filter(m => m.role !== "system").map(m => ({ role: m.role, content: m.content })),
      stream, ...(system ? { system } : {}),
      ...(Number.isFinite(request.temperature) ? { temperature: request.temperature } : {})
    };
  }
  function headers() {
    return { "x-api-key": requireApiKey(apiKey, provider), "anthropic-version": apiVersion, "content-type": "application/json" };
  }
  function normalize(body, model) {
    return {
      provider, model: body.model ?? model,
      text: body.content?.filter(p => p.type === "text").map(p => p.text).join("") ?? "",
      usage: body.usage ? { inputTokens: body.usage.input_tokens ?? null, outputTokens: body.usage.output_tokens ?? null } : null,
      finishReason: body.stop_reason ?? null, responseId: body.id ?? null
    };
  }
  return {
    id: provider, kind: "chat", capabilities: ["text", "streaming"],
    async complete(request) {
      const response = await fetchImpl(`${baseUrl.replace(/\/$/, "")}/v1/messages`, {
        method: "POST", headers: headers(), body: JSON.stringify(buildBody(request)), signal: createRequestSignal(request.signal, timeoutMs)
      });
      return normalize(await readJsonResponse(response, provider), request.model);
    },
    async *stream(request) {
      const response = await fetchImpl(`${baseUrl.replace(/\/$/, "")}/v1/messages`, {
        method: "POST", headers: headers(), body: JSON.stringify(buildBody(request, true)), signal: createRequestSignal(request.signal, timeoutMs)
      });
      if (!response.ok) await readJsonResponse(response, provider);
      for await (const event of readSseEvents(response, provider)) {
        if (event.done) return;
        const data = event.data;
        if (data?.type === "content_block_delta" && data.delta?.type === "text_delta" && typeof data.delta.text === "string") {
          yield { provider, model: request.model, text: data.delta.text };
        }
        if (data?.type === "message_stop") return;
      }
    }
  };
}
