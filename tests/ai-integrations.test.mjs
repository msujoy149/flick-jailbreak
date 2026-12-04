import test from "node:test";
import assert from "node:assert/strict";
import { ProviderError } from "../ai/shared.mjs";
import { createOpenAIAdapter } from "../ai/openai-adapter.mjs";
import { createGeminiAdapter } from "../ai/gemini-adapter.mjs";
import { createAnthropicAdapter } from "../ai/anthropic-adapter.mjs";
import { createAiGateway } from "../ai/gateway.mjs";
import { createSkivAdapter } from "../integrations/skiv-adapter.mjs";

const messages = [{ role: "user", content: "Hello" }];
function response(body, status = 200, headers = {}) {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers });
}

test("OpenAI adapter sends bearer auth and normalizes completion and usage", async () => {
  let captured;
  const adapter = createOpenAIAdapter({ apiKey: "test-openai", fetchImpl: async (url, init) => {
    captured = { url, init };
    return response({ model: "model-x", id: "r1", choices: [{ message: { content: "Hi" }, finish_reason: "stop" }], usage: { prompt_tokens: 3, completion_tokens: 2 } });
  }});
  const result = await adapter.complete({ model: "model-x", messages });
  assert.match(captured.url, /chat\/completions$/);
  assert.equal(captured.init.headers.authorization, "Bearer test-openai");
  assert.equal(result.text, "Hi");
  assert.deepEqual(result.usage, { inputTokens: 3, outputTokens: 2 });
});

test("Gemini adapter uses API key header and maps assistant role", async () => {
  let captured;
  const adapter = createGeminiAdapter({ apiKey: "test-gemini", fetchImpl: async (url, init) => {
    captured = { url, init };
    return response({ modelVersion: "gemini-test", candidates: [{ content: { parts: [{ text: "Hello" }] }, finishReason: "STOP" }] });
  }});
  const result = await adapter.complete({ model: "gemini-test", messages: [{ role: "assistant", content: "Prior" }, ...messages] });
  assert.equal(new Headers(captured.init.headers).get("x-goog-api-key"), "test-gemini");
  assert.equal(JSON.parse(captured.init.body).contents[0].role, "model");
  assert.equal(result.text, "Hello");
});

test("Anthropic adapter sends x-api-key and extracts text blocks", async () => {
  let captured;
  const adapter = createAnthropicAdapter({ apiKey: "test-anthropic", fetchImpl: async (url, init) => {
    captured = { url, init };
    return response({ id: "m1", model: "claude-test", content: [{ type: "text", text: "Bonjour" }], usage: { input_tokens: 4, output_tokens: 1 } });
  }});
  const result = await adapter.complete({ model: "claude-test", messages });
  assert.equal(captured.init.headers["x-api-key"], "test-anthropic");
  assert.equal(result.text, "Bonjour");
  assert.equal(result.usage.outputTokens, 1);
});

test("gateway keeps chat providers separate and only falls back on retryable errors", async () => {
  const primary = { kind: "chat", capabilities: ["text"], async complete() { throw new ProviderError("RATE_LIMIT", "rate limited", { retryable: true }); }, async *stream() {} };
  const secondary = { kind: "chat", capabilities: ["text"], async complete() { return { text: "backup" }; }, async *stream() {} };
  const gateway = createAiGateway({ providers: { openai: primary, gemini: secondary }, defaultProvider: "openai", fallbackOrder: ["gemini"] });
  const result = await gateway.complete({ messages, allowFallback: true });
  assert.equal(result.provider, "gemini");
  assert.equal(result.fallbackUsed, true);
  assert.deepEqual(gateway.listProviders().map(p => p.id), ["openai", "gemini"]);
});

test("gateway refuses to register media adapters as chat providers", () => {
  assert.throws(() => createAiGateway({ providers: { muse: { kind: "media", complete() {}, async *stream() {} } } }), /Unsupported chat provider/);
});

test("Skiv adapter authenticates with Key header and searches library", async () => {
  let captured;
  const skiv = createSkivAdapter({ apiKey: "skiv-test", fetchImpl: async (url, init) => {
    captured = { url: String(url), init };
    return response([["vid123", [1.25, 3.5]]]);
  }});
  const results = await skiv.search({ query: "speaker walking" });
  assert.match(captured.url, /api\.skiv\.com\/api\/search\?q=speaker\+walking/);
  assert.equal(new Headers(captured.init.headers).get("Key"), "skiv-test");
  assert.deepEqual(results, [["vid123", [1.25, 3.5]]]);
  assert.equal(skiv.kind, "media");
});

test("Skiv upload defaults to private and includes multipart file", async () => {
  let captured;
  const skiv = createSkivAdapter({ apiKey: "skiv-test", fetchImpl: async (url, init) => {
    captured = { url: String(url), init };
    return response({ fid: "fid", svid: "svid", visibility: "private" });
  }});
  const result = await skiv.uploadVideo({ file: new Blob(["video"]), filename: "sample.mp4" });
  assert.match(captured.url, /visibility=private/);
  assert.ok(captured.init.body instanceof FormData);
  assert.equal(new Headers(captured.init.headers).get("Key"), "skiv-test");
  assert.equal(result.svid, "svid");
});

test("Skiv transcription returns async job and can poll it", async () => {
  const urls = [];
  const skiv = createSkivAdapter({ apiKey: "skiv-test", fetchImpl: async url => {
    urls.push(String(url));
    return response(urls.length === 1 ? { id: "job-1" } : { status: "done", transcript: "test transcript" });
  }});
  const job = await skiv.transcribe({ file: new Blob(["audio"]), filename: "sample.wav" });
  assert.equal(job.id, "job-1");
  const status = await skiv.getSpeechJob({ jobId: job.id });
  assert.equal(status.transcript, "test transcript");
  assert.match(urls[1], /api\.skiv\.com\/speech\/job-1$/);
});

test("providers reject missing credentials without making network requests", async () => {
  let called = false;
  const adapter = createOpenAIAdapter({ apiKey: "", fetchImpl: async () => { called = true; } });
  await assert.rejects(adapter.complete({ model: "x", messages }), { code: "PROVIDER_NOT_CONFIGURED" });
  assert.equal(called, false);
});

test("OpenAI streaming normalizes text deltas and terminates on DONE", async () => {
  const stream = [
    'data: {"choices":[{"delta":{"content":"Hello"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":" world"}}]}\n\n',
    'data: [DONE]\n\n'
  ].join("");
  const adapter = createOpenAIAdapter({ apiKey: "test-openai", fetchImpl: async () => new Response(stream, { headers: { "content-type": "text/event-stream" } }) });
  const chunks = [];
  for await (const part of adapter.stream({ model: "model-x", messages })) chunks.push(part.text);
  assert.deepEqual(chunks, ["Hello", " world"]);
});

test("provider HTTP errors are normalized and retain retryability", async () => {
  const adapter = createOpenAIAdapter({ apiKey: "test-openai", fetchImpl: async () => response({ error: { message: "Rate limit exceeded" } }, 429) });
  await assert.rejects(adapter.complete({ model: "model-x", messages }), error => {
    assert.ok(error instanceof ProviderError);
    assert.equal(error.status, 429);
    assert.equal(error.retryable, true);
    assert.equal(error.provider, "openai");
    return true;
  });
});

test("Skiv public-video search does not send an account credential", async () => {
  let captured;
  const skiv = createSkivAdapter({ apiKey: "skiv-test", fetchImpl: async (url, init) => {
    captured = { url: String(url), init };
    return response([["video-1", [4.2]]]);
  }});
  await skiv.searchVideo({ videoId: "video-1", query: "spoken words" });
  assert.match(captured.url, /skiv.com\/api\/search\/video\/video-1\?q=spoken\+words/);
  assert.equal(new Headers(captured.init.headers).has("Key"), false);
});
