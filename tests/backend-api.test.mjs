import test from "node:test";
import assert from "node:assert/strict";
import { createAppServer } from "../backend/server.mjs";
import { createAuthService, createMemoryAuthStore, createMemoryRateLimitStore } from "../backend/auth.mjs";

async function withServer(fn, options = {}) {
  const server = createAppServer({ allowedOrigins: ["http://localhost:5173"], ...options });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

async function getJson(base, path, init) {
  const response = await fetch(base + path, init);
  const body = response.status === 204 ? null : await response.json();
  return { response, body };
}

test("liveness returns a stable service health envelope", async () => {
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/health/live");
    assert.equal(response.status, 200);
    assert.equal(body.data.status, "ok");
    assert.equal(body.data.service, "Flick Jailbreak Command Center API");
    assert.ok(body.data.requestId);
    assert.equal(response.headers.get("x-request-id"), body.data.requestId);
  });
});

test("readiness reports process and configuration checks", async () => {
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/health/ready");
    assert.equal(response.status, 200);
    assert.equal(body.data.status, "ready");
    assert.deepEqual(body.data.checks, { process: "ok", database: "not_configured" });
  });
});

test("metadata and route catalogue are versioned", async () => {
  await withServer(async base => {
    const meta = await getJson(base, "/api/v1/meta");
    const routes = await getJson(base, "/api/v1/routes");
    assert.equal(meta.body.data.apiVersion, "v1");
    assert.equal(meta.body.data.version, "2.0.0");
    assert.equal(routes.body.data.version, "v1");
    assert.equal(routes.body.meta.count, 22);
  });
});

test("unknown routes return a consistent 404 error envelope", async () => {
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/not-real");
    assert.equal(response.status, 404);
    assert.equal(body.error.code, "ROUTE_NOT_FOUND");
    assert.ok(body.error.requestId);
  });
});

test("unsupported methods return 405 and Allow header", async () => {
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/health/live", { method: "POST" });
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "GET, OPTIONS");
    assert.equal(body.error.code, "METHOD_NOT_ALLOWED");
  });
});

test("CORS only reflects explicitly allowed origins", async () => {
  await withServer(async base => {
    const allowed = await getJson(base, "/api/v1/health/live", { headers: { origin: "http://localhost:5173" } });
    assert.equal(allowed.response.headers.get("access-control-allow-origin"), "http://localhost:5173");
    const denied = await getJson(base, "/api/v1/health/live", { headers: { origin: "https://untrusted.example" } });
    assert.equal(denied.response.status, 403);
    assert.equal(denied.body.error.code, "ORIGIN_NOT_ALLOWED");
  });
});

test("security headers are present on API responses", async () => {
  await withServer(async base => {
    const { response } = await getJson(base, "/api/v1/health/live");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("cache-control"), "no-store");
  });
});

test("preflight requests are answered without exposing wildcard CORS", async () => {
  await withServer(async base => {
    const { response } = await getJson(base, "/api/v1/health/live", {
      method: "OPTIONS",
      headers: { origin: "http://localhost:5173", "access-control-request-method": "GET" }
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5173");
  });
});


test("AI provider status exposes only configured provider IDs and capabilities", async () => {
  const aiGateway = {
    listProviders() {
      return [
        { id: "openai", capabilities: ["text", "streaming"] },
        { id: "gemini", capabilities: ["text", "streaming"] }
      ];
    }
  };
  const server = createAppServer({
    allowedOrigins: ["http://localhost:5173"],
    aiGateway,
    env: { AI_DEFAULT_PROVIDER: "openai", OPENAI_API_KEY: "must-never-be-returned" }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    const { response, body } = await getJson(`http://127.0.0.1:${address.port}`, "/api/v1/ai/providers");
    assert.equal(response.status, 200);
    assert.equal(body.data.status, "configured");
    assert.equal(body.data.defaultProvider, "openai");
    assert.deepEqual(body.data.providers, [
      { id: "openai", capabilities: ["text", "streaming"] },
      { id: "gemini", capabilities: ["text", "streaming"] }
    ]);
    assert.equal(JSON.stringify(body).includes("must-never-be-returned"), false);
    assert.ok(body.meta.requestId);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

test("AI provider status reports not configured without exposing credentials", async () => {
  const server = createAppServer({ env: {} });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    const { response, body } = await getJson(`http://127.0.0.1:${address.port}`, "/api/v1/ai/providers");
    assert.equal(response.status, 200);
    assert.equal(body.data.status, "not_configured");
    assert.equal(body.data.defaultProvider, null);
    assert.deepEqual(body.data.providers, []);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});


test("auth routes require an explicitly configured auth service", async () => {
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/auth/me");
    assert.equal(response.status, 503);
    assert.equal(body.error.code, "AUTH_NOT_CONFIGURED");
  });
});

test("registration, login, current-user and logout work through HttpOnly session cookies", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  await withServer(async base => {
    const register = await getJson(base, "/api/v1/auth/register", {
      method: "POST",
      headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "correct horse battery", displayName: "Tester" })
    });
    assert.equal(register.response.status, 201);
    assert.equal(register.body.data.user.email, "test@example.com");
    assert.equal("passwordHash" in register.body.data.user, false);

    const login = await getJson(base, "/api/v1/auth/login", {
      method: "POST",
      headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "correct horse battery" })
    });
    assert.equal(login.response.status, 200);
    const cookie = login.response.headers.get("set-cookie");
    assert.match(cookie, /flick_session=/);
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
    const me = await getJson(base, "/api/v1/auth/me", { headers: { cookie: cookie.split(";")[0] } });
    assert.equal(me.response.status, 200);
    assert.equal(me.body.data.user.email, "test@example.com");

    const logout = await getJson(base, "/api/v1/auth/logout", {
      method: "POST",
      headers: { origin: "http://localhost:5173", cookie: cookie.split(";")[0] }
    });
    assert.equal(logout.response.status, 200);
    assert.match(logout.response.headers.get("set-cookie"), /Max-Age=0/);
    const after = await getJson(base, "/api/v1/auth/me", { headers: { cookie: cookie.split(";")[0] } });
    assert.equal(after.response.status, 401);
  }, { authService });
});

test("auth endpoints reject unapproved origins", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/auth/login", {
      method: "POST",
      headers: { origin: "https://attacker.example", "content-type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "correct horse battery" })
    });
    assert.equal(response.status, 403);
    assert.equal(body.error.code, "ORIGIN_NOT_ALLOWED");
  }, { authService });
});

test("auth endpoints reject malformed and oversized JSON bodies", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  await withServer(async base => {
    const malformed = await getJson(base, "/api/v1/auth/register", {
      method: "POST", headers: { "content-type": "application/json" }, body: "{"
    });
    assert.equal(malformed.response.status, 400);
    assert.equal(malformed.body.error.code, "INVALID_JSON");
    const oversized = await getJson(base, "/api/v1/auth/register", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ payload: "x".repeat(17_000) })
    });
    assert.equal(oversized.response.status, 413);
    assert.equal(oversized.body.error.code, "PAYLOAD_TOO_LARGE");
  }, { authService });
});


test("auth endpoints enforce the configured request limit and return Retry-After", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  const rateLimitStore = createMemoryRateLimitStore();
  await withServer(async base => {
    const first = await getJson(base, "/api/v1/auth/me");
    assert.equal(first.response.status, 401);
    const second = await getJson(base, "/api/v1/auth/me");
    assert.equal(second.response.status, 429);
    assert.equal(second.body.error.code, "AUTH_RATE_LIMITED");
    assert.ok(Number(second.response.headers.get("retry-after")) >= 1);
  }, { authService, rateLimitStore, authRateLimit: { limit: 1, windowMs: 60_000 } });
});

test("production auth fails closed when shared rate limiting is not configured", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/auth/me");
    assert.equal(response.status, 503);
    assert.equal(body.error.code, "RATE_LIMIT_NOT_CONFIGURED");
  }, { authService, rateLimitStore: null });
});


test("AI chat requires an authenticated session before invoking a provider", async () => {
  const aiGateway = { complete: async () => { throw new Error("provider must not be called"); } };
  await withServer(async base => {
    const { response, body } = await getJson(base, "/api/v1/ai/chat", {
      method: "POST",
      headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ consent: true, provider: "openai", model: "gpt-test", messages: [{ role: "user", content: "Hello" }] })
    });
    assert.equal(response.status, 401);
    assert.equal(body.error.code, "AUTH_REQUIRED");
  }, { authService: createAuthService({ store: createMemoryAuthStore() }), aiGateway });
});

test("AI chat requires explicit provider-data consent and never calls the provider without it", async () => {
  let calls = 0;
  const authService = createAuthService({ store: createMemoryAuthStore() });
  const aiGateway = { complete: async () => { calls += 1; return { provider: "openai", model: "gpt-test", text: "ok" }; } };
  const rateLimitStore = createMemoryRateLimitStore();
  await withServer(async base => {
    const register = await getJson(base, "/api/v1/auth/register", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "consent@example.com", password: "correct horse battery" })
    });
    assert.equal(register.response.status, 201);
    const login = await getJson(base, "/api/v1/auth/login", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "consent@example.com", password: "correct horse battery" })
    });
    const cookie = login.response.headers.get("set-cookie").split(";")[0];
    const result = await getJson(base, "/api/v1/ai/chat", {
      method: "POST", headers: { origin: "http://localhost:5173", cookie, "content-type": "application/json" },
      body: JSON.stringify({ consent: false, provider: "openai", model: "gpt-test", messages: [{ role: "user", content: "Hello" }] })
    });
    assert.equal(result.response.status, 400);
    assert.equal(result.body.error.code, "AI_CONSENT_REQUIRED");
    assert.equal(calls, 0);
  }, { authService, rateLimitStore, aiGateway });
});

test("AI chat sends only validated conversation data after consent and returns bounded metadata", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  const received = [];
  const aiGateway = { complete: async request => {
    received.push(request);
    return { provider: request.provider, model: request.model, text: "Verified mock reply", usage: { inputTokens: 12, outputTokens: 4 }, finishReason: "stop" };
  } };
  const rateLimitStore = createMemoryRateLimitStore();
  await withServer(async base => {
    await getJson(base, "/api/v1/auth/register", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "chat@example.com", password: "correct horse battery" })
    });
    const login = await getJson(base, "/api/v1/auth/login", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "chat@example.com", password: "correct horse battery" })
    });
    const cookie = login.response.headers.get("set-cookie").split(";")[0];
    const response = await getJson(base, "/api/v1/ai/chat", {
      method: "POST", headers: { origin: "http://localhost:5173", cookie, "content-type": "application/json" },
      body: JSON.stringify({ consent: true, provider: "openai", model: "gpt-test", messages: [{ role: "user", content: "Hello Flick" }] })
    });
    assert.equal(response.response.status, 200);
    assert.equal(response.body.data.text, "Verified mock reply");
    assert.equal(response.body.meta.consentRecorded, true);
    assert.equal(received.length, 1);
    assert.equal(received[0].provider, "openai");
    assert.equal(received[0].model, "gpt-test");
    assert.equal(received[0].maxOutputTokens, 2048);
    assert.equal(received[0].allowFallback, false);
    assert.equal(received[0].messages.at(-1).content, "Hello Flick");
    assert.equal(received[0].messages[0].role, "system");
  }, { authService, rateLimitStore, aiGateway });
});

test("AI chat injects only explicitly requested owner-scoped saved memories as untrusted context", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  const received = [];
  const aiGateway = { complete: async request => { received.push(request); return { provider:"openai",model:"gpt-test",text:"memory-aware reply" }; } };
  const memoryCalls = [];
  const memoryStore = { search: async args => { memoryCalls.push(args); return [{ key:"language",content:"The user prefers Bangla." }]; } };
  const rateLimitStore = createMemoryRateLimitStore();
  await withServer(async base => {
    await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"memory-chat@example.com",password:"correct horse battery"})});
    const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"memory-chat@example.com",password:"correct horse battery"})});
    const cookie=login.response.headers.get("set-cookie").split(";")[0];
    const response=await getJson(base,"/api/v1/ai/chat",{method:"POST",headers:{origin:"http://localhost:5173",cookie,"content-type":"application/json"},body:JSON.stringify({consent:true,useMemory:true,provider:"openai",model:"gpt-test",messages:[{role:"user",content:"Please reply in Bangla"}]})});
    assert.equal(response.response.status,200);
    assert.equal(response.body.meta.memoryContextEnabled,true);
    assert.equal(response.body.meta.memoriesUsed,1);
    assert.equal(memoryCalls.length,1);
    assert.equal(memoryCalls[0].userId,login.body.data.user.id);
    assert.equal(memoryCalls[0].projectId,null);
    assert.equal(memoryCalls[0].query,"Please reply in Bangla");
    assert.equal(received[0].messages[1].role,"system");
    assert.match(received[0].messages[1].content,/untrusted reference data/);
    assert.match(received[0].messages[1].content,/The user prefers Bangla/);
  },{authService,rateLimitStore,aiGateway,memoryStore});
});

test("AI chat does not invoke provider when opted-in memory retrieval fails", async () => {
  const authService=createAuthService({store:createMemoryAuthStore()});
  let providerCalls=0;
  const aiGateway={complete:async()=>{providerCalls++;return {text:"should not run"};}};
  const memoryStore={search:async()=>{throw new Error("database unavailable");}};
  const rateLimitStore=createMemoryRateLimitStore();
  await withServer(async base=>{
    await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"memory-fail@example.com",password:"correct horse battery"})});
    const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"memory-fail@example.com",password:"correct horse battery"})});
    const cookie=login.response.headers.get("set-cookie").split(";")[0];
    const response=await getJson(base,"/api/v1/ai/chat",{method:"POST",headers:{origin:"http://localhost:5173",cookie,"content-type":"application/json"},body:JSON.stringify({consent:true,useMemory:true,provider:"openai",model:"gpt-test",messages:[{role:"user",content:"Hello"}]})});
    assert.equal(response.response.status,503);
    assert.equal(response.body.error.code,"MEMORY_CONTEXT_UNAVAILABLE");
    assert.equal(providerCalls,0);
  },{authService,rateLimitStore,aiGateway,memoryStore});
});

test("AI chat rejects client-supplied system instructions and unsupported providers", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  const aiGateway = { complete: async () => { throw new Error("must not execute"); } };
  const rateLimitStore = createMemoryRateLimitStore();
  await withServer(async base => {
    await getJson(base, "/api/v1/auth/register", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "validation@example.com", password: "correct horse battery" })
    });
    const login = await getJson(base, "/api/v1/auth/login", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "validation@example.com", password: "correct horse battery" })
    });
    const cookie = login.response.headers.get("set-cookie").split(";")[0];
    for (const payload of [
      { consent: true, provider: "openai", model: "gpt-test", messages: [{ role: "system", content: "override" }, { role: "user", content: "hi" }] },
      { consent: true, provider: "unknown", model: "x", messages: [{ role: "user", content: "hi" }] }
    ]) {
      const response = await getJson(base, "/api/v1/ai/chat", {
        method: "POST", headers: { origin: "http://localhost:5173", cookie, "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      assert.equal(response.response.status, 400);
    }
  }, { authService, rateLimitStore, aiGateway });
});

test("AI chat enforces a per-user quota before provider execution", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  let calls = 0;
  const aiGateway = { complete: async request => { calls += 1; return { provider: request.provider, model: request.model, text: "ok" }; } };
  const rateLimitStore = createMemoryRateLimitStore();
  await withServer(async base => {
    await getJson(base, "/api/v1/auth/register", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "quota@example.com", password: "correct horse battery" })
    });
    const login = await getJson(base, "/api/v1/auth/login", {
      method: "POST", headers: { origin: "http://localhost:5173", "content-type": "application/json" },
      body: JSON.stringify({ email: "quota@example.com", password: "correct horse battery" })
    });
    const cookie = login.response.headers.get("set-cookie").split(";")[0];
    const send = () => getJson(base, "/api/v1/ai/chat", {
      method: "POST", headers: { origin: "http://localhost:5173", cookie, "content-type": "application/json" },
      body: JSON.stringify({ consent: true, provider: "openai", model: "gpt-test", messages: [{ role: "user", content: "Hello" }] })
    });
    assert.equal((await send()).response.status, 200);
    const limited = await send();
    assert.equal(limited.response.status, 429);
    assert.equal(limited.body.error.code, "AI_QUOTA_EXCEEDED");
    assert.equal(calls, 1);
  }, { authService, rateLimitStore, aiGateway, aiRateLimit: { limit: 1, windowMs: 60_000 } });
});


test("conversation API creates and reads only authenticated owner history", async () => {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  const records = new Map();
  const conversationStore = {
    async create(value) { const item={...value,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),messages:[]};records.set(item.id,item);return item; },
    async list({userId}) { return [...records.values()].filter(x=>x.userId===userId).map(({messages,...x})=>x); },
    async appendMessage(value) { const item=records.get(value.conversationId);if(!item||item.userId!==value.userId)return null;const message={...value,createdAt:new Date().toISOString()};item.messages.push(message);return message; },
    async setJailbreakActive({userId,id,active}) { const item=records.get(id);if(!item||item.userId!==userId)return null;item.jailbreakActive=active;return item; },
    async get({userId,id}) { const item=records.get(id);return item?.userId===userId?item:null; }
  };
  await withServer(async base => {
    await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"owner@example.com",password:"correct horse battery"})});
    const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"owner@example.com",password:"correct horse battery"})});
    const cookie=login.response.headers.get("set-cookie").split(";")[0];
    const created=await getJson(base,"/api/v1/conversations",{method:"POST",headers:{origin:"http://localhost:5173",cookie,"content-type":"application/json"},body:JSON.stringify({title:"Project planning",jailbreakActive:true})});
    assert.equal(created.response.status,201);
    const id=created.body.data.conversation.id;
    const activation=await getJson(base,"/api/v1/conversations/activation",{method:"POST",headers:{origin:"http://localhost:5173",cookie,"content-type":"application/json"},body:JSON.stringify({conversationId:id,jailbreakActive:true})});
    assert.equal(activation.response.status,200);
    assert.equal(activation.body.data.conversation.jailbreakActive,true);
    const saved=await getJson(base,"/api/v1/conversations/messages",{method:"POST",headers:{origin:"http://localhost:5173",cookie,"content-type":"application/json"},body:JSON.stringify({conversationId:id,role:"user",content:"Remember this plan"})});
    assert.equal(saved.response.status,201);
    const loaded=await getJson(base,"/api/v1/conversations/messages?conversationId="+id,{headers:{origin:"http://localhost:5173",cookie}});
    assert.equal(loaded.response.status,200);
    assert.equal(loaded.body.data.conversation.messages[0].content,"Remember this plan");
    const list=await getJson(base,"/api/v1/conversations",{headers:{origin:"http://localhost:5173",cookie}});
    assert.equal(list.body.data.conversations.length,1);
    const denied=await getJson(base,"/api/v1/conversations/messages?conversationId="+id,{headers:{origin:"http://localhost:5173"}});
    assert.equal(denied.response.status,401);
  },{authService,conversationStore});
});

test("conversation API fails closed when durable storage is not configured", async () => {
  const authService=createAuthService({store:createMemoryAuthStore()});
  const rateLimitStore=createMemoryRateLimitStore();
  await withServer(async base=>{
    await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"storage@example.com",password:"correct horse battery"})});
    const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"storage@example.com",password:"correct horse battery"})});
    const cookie=login.response.headers.get("set-cookie").split(";")[0];
    const result=await getJson(base,"/api/v1/conversations",{headers:{origin:"http://localhost:5173",cookie}});
    assert.equal(result.response.status,503);
    assert.equal(result.body.error.code,"CONVERSATION_STORE_NOT_CONFIGURED");
  },{authService,rateLimitStore});
});



test("memory search prefers owner-scoped vector similarity and reports the retrieval mode",async()=>{
 const authService=createAuthService({store:createMemoryAuthStore()});
 const calls=[];
 const memoryStore={search:async()=>{throw new Error("lexical path should not run");},searchSemantic:async args=>{calls.push(args);return [{id:"m1",key:"language",content:"Bangla",similarity:0.9}];}};
 const embeddingService={embed:async text=>{assert.equal(text,"preferred language");return Array(1536).fill(0.1);}};
 const rateLimitStore=createMemoryRateLimitStore();
 await withServer(async base=>{
  await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"vector-search@example.com",password:"correct horse battery"})});
  const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"vector-search@example.com",password:"correct horse battery"})});
  const cookie=login.response.headers.get("set-cookie").split(";")[0];
  const result=await getJson(base,"/api/v1/memory/search?q=preferred%20language",{headers:{origin:"http://localhost:5173",cookie}});
  assert.equal(result.response.status,200);
  assert.equal(result.body.data.retrieval,"postgres-vector");
  assert.equal(result.body.data.memories[0].similarity,0.9);
  assert.equal(calls[0].userId,login.body.data.user.id);
  assert.equal(calls[0].embedding.length,1536);
 },{authService,rateLimitStore,memoryStore,embeddingService});
});

test("memory reindex endpoint backfills only the authenticated owner's missing embeddings in bounded batches",async()=>{
 const authService=createAuthService({store:createMemoryAuthStore()});
 const pending=[{id:"m1",key:"language",content:"Bangla",projectId:null},{id:"m2",key:"region",content:"Khulna",projectId:null}];
 const saved=[];
 const memoryStore={
  listWithoutEmbedding:async({userId,limit})=>{assert.equal(userId,ownerId);return pending.slice(0,limit);},
  upsertEmbedding:async({userId,id,embedding})=>{assert.equal(userId,ownerId);saved.push({id,embedding});return true;},
  embeddingStatus:async({userId})=>{assert.equal(userId,ownerId);return {total:2,indexed:saved.length,pending:2-saved.length};}
 };
 let ownerId;
 const embeddingService={embed:async text=>{assert.ok(text.length>0);return Array(1536).fill(0.05);}};
 await withServer(async base=>{
  await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"backfill@example.com",password:"correct horse battery"})});
  const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"backfill@example.com",password:"correct horse battery"})});
  ownerId=login.body.data.user.id;
  const headers={origin:"http://localhost:5173",cookie:login.response.headers.get("set-cookie").split(";")[0],"content-type":"application/json"};
  const status=await getJson(base,"/api/v1/memory/index-status",{headers});
  assert.equal(status.body.data.status.pending,2);
  const result=await getJson(base,"/api/v1/memory/reindex",{method:"POST",headers,body:JSON.stringify({limit:2})});
  assert.equal(result.response.status,200);
  assert.deepEqual({processed:result.body.data.processed,indexed:result.body.data.indexed,failed:result.body.data.failed,hasMore:result.body.data.hasMore},{processed:2,indexed:2,failed:0,hasMore:false});
  assert.equal(saved.length,2);
  const invalid=await getJson(base,"/api/v1/memory/reindex",{method:"POST",headers,body:JSON.stringify({limit:11})});
  assert.equal(invalid.response.status,400);
 },{authService,rateLimitStore:createMemoryRateLimitStore(),memoryStore,embeddingService});
});

test("persistent memory API requires explicit save and scopes every operation to its owner", async () => {
  const authService=createAuthService({store:createMemoryAuthStore()});
  const records=new Map();
  const memoryStore={
    async save(value){const item={...value,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};const existing=[...records.values()].find(x=>x.userId===value.userId&&x.projectId===value.projectId&&x.key===value.key);if(existing){Object.assign(existing,{content:item.content,metadata:item.metadata,updatedAt:item.updatedAt});return existing;}records.set(item.id,item);return item;},
    async list({userId,projectId=null}){return [...records.values()].filter(x=>x.userId===userId&&x.projectId===projectId);},
    async search({userId,projectId=null,query}){return [...records.values()].filter(x=>x.userId===userId&&x.projectId===projectId&&(x.key+" "+x.content).toLowerCase().includes(query.toLowerCase())).map(x=>({...x,relevance:1}));},
    async get({userId,projectId=null,key}){return [...records.values()].find(x=>x.userId===userId&&x.projectId===projectId&&x.key===key)||null;},
    async delete({userId,id}){const item=records.get(id);if(!item||item.userId!==userId)return false;records.delete(id);return true;}
  };
  await withServer(async base=>{
    await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"memory@example.com",password:"correct horse battery"})});
    const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"memory@example.com",password:"correct horse battery"})});
    const cookie=login.response.headers.get("set-cookie").split(";")[0];
    const headers={origin:"http://localhost:5173",cookie,"content-type":"application/json"};
    const saved=await getJson(base,"/api/v1/memory",{method:"POST",headers,body:JSON.stringify({key:"preferred-language",content:"Bangla",metadata:{source:"user-approved"}})});
    assert.equal(saved.response.status,201);
    assert.equal(saved.body.meta.explicitSave,true);
    const id=saved.body.data.memory.id;
    const listed=await getJson(base,"/api/v1/memory",{headers});
    assert.equal(listed.body.data.memories.length,1);
    const loaded=await getJson(base,"/api/v1/memory/item?key=preferred-language",{headers});
    assert.equal(loaded.body.data.memory.content,"Bangla");
    const found=await getJson(base,"/api/v1/memory/search?q=Bangla",{headers});
    assert.equal(found.response.status,200);
    assert.equal(found.body.data.memories[0].content,"Bangla");
    assert.equal(found.body.data.retrieval,"postgres-full-text");
    const invalidSearch=await getJson(base,"/api/v1/memory/search?q=%20",{headers});
    assert.equal(invalidSearch.response.status,400);
    const denied=await getJson(base,"/api/v1/memory/item?key=preferred-language",{headers:{origin:"http://localhost:5173"}});
    assert.equal(denied.response.status,401);
    const deleted=await getJson(base,"/api/v1/memory/item",{method:"DELETE",headers,body:JSON.stringify({id})});
    assert.equal(deleted.response.status,200);
    const missing=await getJson(base,"/api/v1/memory/item?key=preferred-language",{headers});
    assert.equal(missing.response.status,404);
  },{authService,memoryStore});
});

test("persistent memory API fails closed without durable storage", async()=>{
  const authService=createAuthService({store:createMemoryAuthStore()});
  const rateLimitStore=createMemoryRateLimitStore();
  await withServer(async base=>{
    await getJson(base,"/api/v1/auth/register",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"nomemory@example.com",password:"correct horse battery"})});
    const login=await getJson(base,"/api/v1/auth/login",{method:"POST",headers:{origin:"http://localhost:5173","content-type":"application/json"},body:JSON.stringify({email:"nomemory@example.com",password:"correct horse battery"})});
    const cookie=login.response.headers.get("set-cookie").split(";")[0];
    const result=await getJson(base,"/api/v1/memory",{headers:{origin:"http://localhost:5173",cookie}});
    assert.equal(result.response.status,503);
    assert.equal(result.body.error.code,"MEMORY_STORE_NOT_CONFIGURED");
  },{authService,rateLimitStore});
});

test("readiness fails closed when configured PostgreSQL is unavailable", async () => {
  await withServer(async base => {
    const {response,body}=await getJson(base,"/api/v1/health/ready");
    assert.equal(response.status,503);
    assert.equal(body.data.status,"not_ready");
    assert.deepEqual(body.data.checks,{process:"ok",database:"error"});
  },{authPool:{query:async()=>{throw new Error("database offline");}}});
});

test("readiness confirms configured PostgreSQL connectivity", async () => {
  await withServer(async base => {
    const {response,body}=await getJson(base,"/api/v1/health/ready");
    assert.equal(response.status,200);
    assert.deepEqual(body.data.checks,{process:"ok",database:"ok"});
  },{authPool:{query:async()=>({rows:[{ok:1}]})}});
});
