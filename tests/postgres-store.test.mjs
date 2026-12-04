import test from "node:test";
import assert from "node:assert/strict";
import { createPostgresAuthStore, createPostgresMemoryStore, createPostgresRateLimitStore } from "../backend/postgres-store.mjs";

function fakePool(handler) {
  const calls = [];
  return { calls, async query(sql, params=[]) { calls.push({sql,params}); return handler(sql,params); } };
}

test("PostgreSQL auth adapter maps user rows and parameterizes lookups", async () => {
  const row = {id:"u1",email:"user@example.com",display_name:"User",password_salt:"salt",password_hash:"hash",created_at:"2026-01-01T00:00:00Z"};
  const pool = fakePool(() => ({rows:[row],rowCount:1}));
  const user = await createPostgresAuthStore(pool).findUserByEmail("user@example.com");
  assert.equal(user.displayName,"User");
  assert.deepEqual(pool.calls[0].params,["user@example.com"]);
  assert.match(pool.calls[0].sql,/WHERE email=\$1/);
});

test("unique email conflicts map to the auth service error contract", async () => {
  const pool = fakePool(() => { throw Object.assign(new Error("duplicate"),{code:"23505"}); });
  const store = createPostgresAuthStore(pool);
  await assert.rejects(store.createUser({id:"u",email:"x@y.com",displayName:"X",passwordSalt:"s",passwordHash:"h",createdAt:"2026-01-01T00:00:00Z"}),{code:"EMAIL_EXISTS",status:409});
});

test("sessions store only token digests and support expiry cleanup", async () => {
  const pool = fakePool((sql,params) => ({rows:[{token_hash:params[0],user_id:"u1",expires_at:"2026-01-01T00:00:00Z"}],rowCount:1}));
  const store = createPostgresAuthStore(pool);
  const s = await store.createSession({tokenHash:"digest",userId:"u1",expiresAt:1767225600000});
  assert.equal(s.tokenHash,"digest");
  assert.match(pool.calls[0].sql,/INSERT INTO auth_sessions/);
  await store.deleteExpiredSessions(1767225600000);
  assert.match(pool.calls[1].sql,/expires_at <= \$1/);
});

test("project memory reads and deletes are owner-scoped", async () => {
  const row = {id:"m1",user_id:"u1",project_id:"p1",memory_key:"plan",content:"private",metadata:{kind:"note"},created_at:"2026-01-01T00:00:00Z",updated_at:"2026-01-02T00:00:00Z"};
  const pool = fakePool(sql => ({rows:sql.startsWith("DELETE")?[{id:"m1"}]:[row],rowCount:1}));
  const store = createPostgresMemoryStore(pool);
  const item = await store.get({userId:"u1",projectId:"p1",key:"plan"});
  assert.equal(item.content,"private");
  assert.deepEqual(pool.calls[0].params,["u1","p1","plan"]);
  assert.match(pool.calls[0].sql,/user_id=\$1/);
  assert.equal(await store.delete({userId:"u1",id:"m1"}),true);
  assert.match(pool.calls[1].sql,/user_id=\$1 AND id=\$2/);
});

test("memory list clamps limit and rejects missing owner", async () => {
  const pool = fakePool(() => ({rows:[],rowCount:0}));
  const store = createPostgresMemoryStore(pool);
  await store.list({userId:"u1",limit:999});
  assert.deepEqual(pool.calls[0].params,["u1",null,100]);
  await assert.rejects(store.list({}),/userId is required/);
});


test("PostgreSQL rate limiter uses an atomic shared upsert window", async () => {
  const pool = fakePool((sql, params) => ({ rows: [{ request_count: 3, expires_at: params[2] }], rowCount: 1 }));
  const store = createPostgresRateLimitStore(pool);
  const result = await store.consume({ key: "ip:/api/v1/auth/login", limit: 2, windowMs: 60_000, now: 1767225601000 });
  assert.equal(result.allowed, false);
  assert.equal(result.remaining, 0);
  assert.equal(result.resetAt, 1767225660000);
  assert.match(pool.calls[0].sql, /ON CONFLICT \(bucket_key,window_start\) DO UPDATE SET request_count=auth_rate_limits.request_count\+1/);
  assert.deepEqual(pool.calls[0].params.slice(0, 2), ["ip:/api/v1/auth/login", new Date(1767225600000)]);
});
