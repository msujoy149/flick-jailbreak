import test from "node:test";
import assert from "node:assert/strict";
import {
  clearSessionCookie,
  createAuthService,
  createMemoryAuthStore,
  createMemoryRateLimitStore,
  sessionCookie
} from "../backend/auth.mjs";

function setup(options = {}) {
  let clock = 1_800_000_000_000;
  const store = createMemoryAuthStore();
  const auth = createAuthService({ store, now: () => clock, ...options });
  return { auth, store, advance: ms => { clock += ms; } };
}

test("registration normalizes email and never returns password material", async () => {
  const { auth, store } = setup();
  const user = await auth.register({ email: "  USER@Example.COM ", password: "correct horse battery", displayName: "User" });
  assert.equal(user.email, "user@example.com");
  assert.equal(user.displayName, "User");
  assert.equal("passwordHash" in user, false);
  assert.equal("passwordSalt" in user, false);
  const stored = await store.findUserByEmail("user@example.com");
  assert.ok(stored.passwordHash);
  assert.notEqual(stored.passwordHash, "correct horse battery");
});

test("registration rejects malformed email and weak passwords", async () => {
  const { auth } = setup();
  await assert.rejects(auth.register({ email: "not-an-email", password: "correct horse battery" }), { code: "VALIDATION_ERROR", status: 400 });
  await assert.rejects(auth.register({ email: "user@example.com", password: "short" }), { code: "VALIDATION_ERROR", status: 400 });
});

test("duplicate registration is rejected", async () => {
  const { auth } = setup();
  await auth.register({ email: "user@example.com", password: "correct horse battery" });
  await assert.rejects(auth.register({ email: "USER@example.com", password: "another secure password" }), { code: "EMAIL_EXISTS", status: 409 });
});

test("login creates opaque session and authentication returns only public user data", async () => {
  const { auth, store } = setup();
  await auth.register({ email: "user@example.com", password: "correct horse battery" });
  const session = await auth.login({ email: "USER@example.com", password: "correct horse battery" });
  assert.equal(session.user.email, "user@example.com");
  assert.match(session.token, /^[A-Za-z0-9_-]{40,}$/);
  assert.equal(await store.findSession(session.token), null, "raw bearer token must not be stored");
  const authenticated = await auth.authenticate(session.token);
  assert.deepEqual(authenticated, session.user);
  assert.equal("passwordHash" in authenticated, false);
});

test("invalid credentials do not disclose whether an account exists", async () => {
  const { auth } = setup();
  await auth.register({ email: "user@example.com", password: "correct horse battery" });
  await assert.rejects(auth.login({ email: "user@example.com", password: "wrong password" }), { code: "INVALID_CREDENTIALS", status: 401 });
  await assert.rejects(auth.login({ email: "missing@example.com", password: "wrong password" }), { code: "INVALID_CREDENTIALS", status: 401 });
});

test("logout revokes a session", async () => {
  const { auth } = setup();
  await auth.register({ email: "user@example.com", password: "correct horse battery" });
  const session = await auth.login({ email: "user@example.com", password: "correct horse battery" });
  await auth.logout(session.token);
  assert.equal(await auth.authenticate(session.token), null);
});

test("expired sessions are rejected and removed", async () => {
  const { auth, advance, store } = setup({ sessionTtlMs: 60_000 });
  await auth.register({ email: "user@example.com", password: "correct horse battery" });
  const session = await auth.login({ email: "user@example.com", password: "correct horse battery" });
  advance(60_001);
  assert.equal(await auth.authenticate(session.token), null);
  assert.equal(await store.findSession((await import("node:crypto")).createHash("sha256").update(session.token).digest("hex")), null);
});

test("session cookies are HttpOnly, SameSite=Lax and Secure in production", () => {
  const cookie = sessionCookie("opaque-token", { secure: true });
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  assert.match(clearSessionCookie({ secure: true }), /Max-Age=0/);
});


test("development rate-limit buckets expire at the end of their fixed window", async () => {
  let clock = 1_800_000_000_000;
  const store = createMemoryRateLimitStore({ now: () => clock });
  const first = await store.consume({ key: "client:/login", limit: 1, windowMs: 60_000 });
  const blocked = await store.consume({ key: "client:/login", limit: 1, windowMs: 60_000 });
  assert.equal(first.allowed, true);
  assert.equal(blocked.allowed, false);
  clock += 60_000;
  const nextWindow = await store.consume({ key: "client:/login", limit: 1, windowMs: 60_000 });
  assert.equal(nextWindow.allowed, true);
  assert.equal(nextWindow.remaining, 0);
});
