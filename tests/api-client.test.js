import test from "node:test";
import assert from "node:assert/strict";
import { createApiClient, normalizeApiBase } from "../src/api-client.js";

test("API base URL normalization rejects unsafe or malformed URLs", () => {
  assert.equal(normalizeApiBase("https://api.example.com/"), "https://api.example.com");
  assert.equal(normalizeApiBase("https://example.com/flick/"), "https://example.com/flick");
  for (const value of ["javascript:alert(1)", "https://user:pass@example.com", "https://example.com/?token=x", "https://example.com/#frag"]) {
    assert.throws(() => normalizeApiBase(value));
  }
});

test("API client sends credentials and never stores or returns session tokens", async () => {
  const calls = [];
  const client = createApiClient({
    baseUrl: "https://api.example.com",
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return new Response(JSON.stringify({ data: { user: { id: "u1", email: "test@example.com" } } }), {
        status: 200, headers: { "content-type": "application/json" }
      });
    }
  });
  const result = await client.login({ email: "test@example.com", password: "long-password" });
  assert.equal(result.data.user.id, "u1");
  assert.equal(calls[0].options.credentials, "include");
  assert.equal(calls[0].options.cache, "no-store");
  assert.equal(calls[0].options.body, JSON.stringify({ email: "test@example.com", password: "long-password" }));
  assert.equal(JSON.stringify(result).includes("token"), false);
});

test("chat sends explicit consent and only the selected provider/model/messages", async () => {
  let captured;
  const client = createApiClient({
    baseUrl: "http://localhost:8787",
    fetchImpl: async (_url, options) => {
      captured = options;
      return new Response(JSON.stringify({ data: { text: "hello" } }), { status: 200 });
    }
  });
  await client.chat({ provider: "openai", model: "gpt-test", messages: [{ role: "user", content: "Hi" }], consent: true });
  assert.deepEqual(JSON.parse(captured.body), {
    provider: "openai", model: "gpt-test", messages: [{ role: "user", content: "Hi" }], consent: true, jailbreakActive: false
  });
});

test("chat explicitly sends the active profile flag without allowing caller-supplied system messages", async () => {
  let captured;
  const client = createApiClient({
    baseUrl: "http://localhost:8787",
    fetchImpl: async (_url, options) => {
      captured = JSON.parse(options.body);
      return new Response(JSON.stringify({ data: { text: "hello" } }), { status: 200 });
    }
  });
  await client.chat({ provider: "openai", model: "gpt-test", messages: [{ role: "user", content: "Hi" }], consent: true, jailbreakActive: true });
  assert.equal(captured.jailbreakActive, true);
  assert.deepEqual(captured.messages, [{ role: "user", content: "Hi" }]);
});

test("API errors retain safe status and request identifiers", async () => {
  const client = createApiClient({
    baseUrl: "http://localhost:8787",
    fetchImpl: async () => new Response(JSON.stringify({ error: { code: "AUTH_REQUIRED", message: "Sign in.", requestId: "req-1" } }), { status: 401 })
  });
  await assert.rejects(client.me(), error => error.status === 401 && error.code === "AUTH_REQUIRED" && error.requestId === "req-1");
});


test("persistent conversation helpers use encoded IDs and authenticated JSON requests", async () => {
  const calls=[];
  const client=createApiClient({baseUrl:"https://api.example.com",fetchImpl:async(url,options)=>{
    calls.push({url,options});
    return new Response(JSON.stringify({data:{conversation:{id:"c1"},message:{id:"m1"}}}),{status:200});
  }});
  await client.getConversation("id/with spaces");
  await client.appendConversationMessage({conversationId:"c1",role:"user",content:"hello"});
  assert.equal(calls[0].url,"https://api.example.com/api/v1/conversations/messages?conversationId=id%2Fwith%20spaces");
  assert.equal(JSON.parse(calls[1].options.body).conversationId,"c1");
  assert.equal(calls[1].options.credentials,"include");
  await client.updateConversation({conversationId:"c1",jailbreakActive:true});
  assert.equal(calls[2].url,"https://api.example.com/api/v1/conversations/activation");
  assert.equal(calls[2].options.method,"POST");
  assert.deepEqual(JSON.parse(calls[2].options.body),{conversationId:"c1",jailbreakActive:true});
  await client.searchMemories({query:"Bangla preferences",limit:10});
  assert.equal(calls[3].url,"https://api.example.com/api/v1/memory/search?q=Bangla%20preferences&limit=10");

  await client.listMemories({projectId:"project 1",limit:20});
  assert.equal(calls[4].url,"https://api.example.com/api/v1/memory?limit=20&projectId=project%201");
  await client.getMemory({key:"favorite color",projectId:"project 1"});
  assert.equal(calls[5].url,"https://api.example.com/api/v1/memory/item?key=favorite%20color&projectId=project%201");
  await client.saveMemory({key:"language",content:"Bangla"});
  assert.equal(calls[6].options.method,"POST");
  await client.deleteMemory("m1");
  assert.equal(calls[7].options.method,"DELETE");
});
