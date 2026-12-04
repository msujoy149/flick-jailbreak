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
  assert.ok(pool.calls[0].sql.includes("user_id=$1"));
  assert.equal(await store.delete({userId:"u1",id:"m1"}),true);
  assert.match(pool.calls[1].sql,/user_id=\$1 AND id=\$2/);
});

test("memory search uses PostgreSQL full-text ranking and scopes query by owner and project",async()=>{
 const row={id:"m1",user_id:"u1",project_id:null,memory_key:"language",content:"Bangla",metadata:{},created_at:"2026-01-01T00:00:00Z",updated_at:"2026-01-02T00:00:00Z",relevance:"0.75"};
 const pool=fakePool(()=>({rows:[row],rowCount:1}));
 const results=await createPostgresMemoryStore(pool).search({userId:"u1",query:"Bangla",limit:12});
 assert.equal(results[0].content,"Bangla");
 assert.equal(results[0].relevance,0.75);
 assert.deepEqual(pool.calls[0].params,["u1",null,"Bangla",12]);
 assert.match(pool.calls[0].sql,/plainto_tsquery/);
 assert.match(pool.calls[0].sql,/ts_rank/);
 assert.ok(pool.calls[0].sql.includes("user_id=$1"));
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


test("conversation store scopes every operation to the authenticated owner", async () => {
  const rows = {
    conversation: { id:"c1",user_id:"u1",title:"Plan",jailbreak_active:true,created_at:"2026-01-01T00:00:00Z",updated_at:"2026-01-02T00:00:00Z" },
    message: { id:"m1",conversation_id:"c1",user_id:"u1",role:"user",content:"Hello",created_at:"2026-01-02T00:00:00Z" }
  };
  const pool = fakePool((sql) => {
    if (sql.startsWith("INSERT INTO conversations")) return { rows:[rows.conversation],rowCount:1 };
    if (sql.startsWith("SELECT id,user_id,title")) return { rows:[rows.conversation],rowCount:1 };
    if (sql.startsWith("SELECT id,conversation_id")) return { rows:[rows.message],rowCount:1 };
    if (sql.startsWith("WITH owned AS")) return { rows:[rows.message],rowCount:1 };
    if (sql.startsWith("DELETE FROM conversations")) return { rows:[{id:"c1"}],rowCount:1 };
    return { rows:[],rowCount:0 };
  });
  const { createPostgresConversationStore } = await import("../backend/postgres-store.mjs");
  const store = createPostgresConversationStore(pool);
  const created = await store.create({ id:"c1",userId:"u1",title:" Plan ",jailbreakActive:true });
  assert.equal(created.title,"Plan");
  assert.deepEqual(pool.calls[0].params,["c1","u1","Plan",true]);
  const listed = await store.list({userId:"u1",limit:999});
  assert.equal(listed[0].userId,"u1");
  assert.deepEqual(pool.calls[1].params,["u1",100]);
  const history = await store.get({userId:"u1",id:"c1"});
  assert.equal(history.messages[0].content,"Hello");
  assert.deepEqual(pool.calls[2].params,["u1","c1"]);
  const appended = await store.appendMessage({id:"m1",conversationId:"c1",userId:"u1",role:"user",content:"Hello"});
  assert.equal(appended.userId,"u1");
  assert.match(pool.calls[4].sql,/WHERE id=\$1 AND user_id=\$2/);
  assert.equal(await store.delete({userId:"u1",id:"c1"}),true);
  assert.deepEqual(pool.calls[5].params,["u1","c1"]);
});

test("conversation store rejects invalid messages and missing owners", async () => {
  const pool = fakePool(() => ({rows:[],rowCount:0}));
  const { createPostgresConversationStore } = await import("../backend/postgres-store.mjs");
  const store = createPostgresConversationStore(pool);
  await assert.rejects(store.list({}),/userId is required/);
  await assert.rejects(store.appendMessage({id:"m",conversationId:"c",userId:"u",role:"system",content:"x"}),/valid message/);
});


test("memory save validates and stores 1536-dimensional embeddings",async()=>{
 const row={id:"m1",user_id:"u1",project_id:null,memory_key:"language",content:"Bangla",metadata:{},created_at:"2026-01-01T00:00:00Z",updated_at:"2026-01-02T00:00:00Z",has_embedding:true};
 const pool=fakePool(()=>({rows:[row],rowCount:1}));
 const vector=Array(1536).fill(0.01);
 const saved=await createPostgresMemoryStore(pool).save({id:"m1",userId:"u1",key:"language",content:"Bangla",embedding:vector});
 assert.equal(saved.hasEmbedding,true);
 assert.equal(pool.calls[0].params[6],"["+vector.join(",")+"]");
 await assert.rejects(createPostgresMemoryStore(pool).save({id:"m2",userId:"u1",key:"x",content:"y",embedding:[1]}),/1536/);
});

test("semantic memory search uses cosine distance and owner/project constraints",async()=>{
 const row={id:"m1",user_id:"u1",project_id:null,memory_key:"language",content:"Bangla",metadata:{},created_at:"2026-01-01T00:00:00Z",updated_at:"2026-01-02T00:00:00Z",similarity:"0.91"};
 const pool=fakePool(()=>({rows:[row],rowCount:1}));
 const vector=Array(1536).fill(0.02);
 const found=await createPostgresMemoryStore(pool).searchSemantic({userId:"u1",embedding:vector,limit:5,minSimilarity:0.25});
 assert.equal(found[0].similarity,0.91);
 assert.deepEqual(pool.calls[0].params.slice(0,2),["u1",null]);
 assert.ok(pool.calls[0].sql.includes("embedding <=> $3::vector"));
 assert.ok(pool.calls[0].sql.includes("user_id=$1"));
 assert.equal(pool.calls[0].params[3],0.25);
});


test("embedding backfill store lists only pending or failed owner records with attempt limits",async()=>{
 const pool=fakePool(()=>({rows:[{id:"m1",user_id:"u1",project_id:null,memory_key:"language",content:"Bangla",embedding_attempts:1}],rowCount:1}));
 const rows=await createPostgresMemoryStore(pool).listEmbeddingBackfillBatch({limit:10,maxAttempts:3});
 assert.equal(rows[0].userId,"u1");
 assert.ok(pool.calls[0].sql.includes("embedding IS NULL"));
 assert.ok(pool.calls[0].sql.includes("embedding_status IN ('pending','failed')"));
 assert.deepEqual(pool.calls[0].params,[3,10]);
});

test("embedding lifecycle marks failures and reports aggregate state",async()=>{
 const pool=fakePool((sql)=>sql.includes("COUNT(*)")?{rows:[{total:9,ready:5,pending:2,failed:1,exhausted:1}],rowCount:1}:{rows:[{id:"m1"}],rowCount:1});
 const store=createPostgresMemoryStore(pool);
 assert.equal(await store.markEmbeddingFailed({userId:"u1",id:"m1",error:"provider timeout"}),true);
 assert.ok(pool.calls[0].sql.includes("embedding_status='failed'"));
 assert.equal(pool.calls[0].params[0],"u1");
 const stats=await store.getEmbeddingStats();
 assert.deepEqual(stats,{total:9,ready:5,pending:2,failed:1,exhausted:1});
});
