import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createAppServer } from "../backend/server.mjs";
import { createAuthService, createMemoryAuthStore } from "../backend/auth.mjs";

async function withServer(fn) {
  const authService = createAuthService({ store: createMemoryAuthStore() });
  const server = createAppServer({ authService, allowedOrigins: ["http://localhost:5173"] });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

async function request(base, path, init = {}) {
  const response = await fetch(base + path, init);
  const body = response.status === 204 ? null : await response.json();
  return { response, body };
}

test("end-to-end auth journey registers, authenticates, rejects hostile origin and logs out", async () => {
  await withServer(async base => {
    const origin = "http://localhost:5173";
    const register = await request(base, "/api/v1/auth/register", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ email: "journey@example.com", password: "correct horse battery", displayName: "Journey" })
    });
    assert.equal(register.response.status, 201);
    assert.equal(register.body.data.user.email, "journey@example.com");
    assert.equal(JSON.stringify(register.body).includes("passwordHash"), false);

    const login = await request(base, "/api/v1/auth/login", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ email: "journey@example.com", password: "correct horse battery" })
    });
    assert.equal(login.response.status, 200);
    const cookie = login.response.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
    const sessionCookie = cookie.split(";")[0];

    const me = await request(base, "/api/v1/auth/me", { headers: { cookie: sessionCookie } });
    assert.equal(me.response.status, 200);
    assert.equal(me.body.data.user.email, "journey@example.com");

    const hostile = await request(base, "/api/v1/auth/me", {
      headers: { origin: "https://untrusted.example", cookie: sessionCookie }
    });
    assert.equal(hostile.response.status, 403);
    assert.equal(hostile.body.error.code, "ORIGIN_NOT_ALLOWED");

    const logout = await request(base, "/api/v1/auth/logout", {
      method: "POST",
      headers: { origin, cookie: sessionCookie }
    });
    assert.equal(logout.response.status, 200);
    const afterLogout = await request(base, "/api/v1/auth/me", { headers: { cookie: sessionCookie } });
    assert.equal(afterLogout.response.status, 401);
  });
});

test("frontend shell preserves accessible navigation and all eight core workspace entries", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const requiredViews = ["jailbreak-prompt", "dashboard", "commands", "code-lab", "developer-tools", "security", "terms", "settings", "about"];
  assert.match(html, /<meta name="viewport"/);
  assert.match(html, /<main\b/);
  assert.match(html, /<nav\b[^>]*aria-label="Main navigation"/);
  for (const view of requiredViews) assert.match(html, new RegExp(`data-view=["']${view}["']`), `missing workspace view: ${view}`);
});

test("frontend stylesheet retains responsive layout breakpoints and keyboard focus treatment", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /@media\s*\(/, "responsive media queries must remain present");
  assert.match(css, /:focus-visible/, "keyboard focus styling must remain present");
  assert.match(css, /prefers-reduced-motion/, "reduced-motion preference must be respected");
});
