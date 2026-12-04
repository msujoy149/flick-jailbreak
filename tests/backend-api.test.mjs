import test from "node:test";
import assert from "node:assert/strict";
import { createAppServer } from "../backend/server.mjs";

async function withServer(fn) {
  const server = createAppServer({ allowedOrigins: ["http://localhost:5173"] });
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
    assert.deepEqual(body.data.checks, { process: "ok", configuration: "ok" });
  });
});

test("metadata and route catalogue are versioned", async () => {
  await withServer(async base => {
    const meta = await getJson(base, "/api/v1/meta");
    const routes = await getJson(base, "/api/v1/routes");
    assert.equal(meta.body.data.apiVersion, "v1");
    assert.equal(meta.body.data.version, "2.0.0");
    assert.equal(routes.body.data.version, "v1");
    assert.equal(routes.body.meta.count, 5);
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
