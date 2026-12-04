import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createPostgresPool, runPostgresMigrations } from "../database/runtime.mjs";

test("PostgreSQL pool validates required URL and bounds runtime settings", async () => {
  await assert.rejects(createPostgresPool({ env: {} }), /DATABASE_URL is required/);
  let config;
  class FakePool { constructor(value) { config = value; } }
  const pool = await createPostgresPool({ env: { DATABASE_URL:"postgres://user:pass@localhost/db", DATABASE_SSL:"verify-full", PG_POOL_MAX:"500" }, PoolClass:FakePool });
  assert.equal(pool instanceof FakePool,true);
  assert.equal(config.max,10);
  assert.deepEqual(config.ssl,{rejectUnauthorized:true});
  assert.equal(config.application_name,"flick-jailbreak-api");
});

test("migration runner applies ordered migrations once and verifies immutable checksums", async () => {
  const dir = await mkdtemp(join(tmpdir(),"flick-migrations-"));
  try {
    await writeFile(join(dir,"0002_second.sql"),"BEGIN; SELECT 2; COMMIT;\n");
    await writeFile(join(dir,"0001_first.sql"),"BEGIN; SELECT 1; COMMIT;\n");
    await writeFile(join(dir,"notes.txt"),"ignored");
    const applied = new Map();
    const statements = [];
    const client = {
      async query(sql,params=[]) {
        statements.push({sql,params});
        if (sql.startsWith("SELECT checksum_sha256")) {
          const checksum=applied.get(params[0]);
          return {rows:checksum?[{checksum_sha256:checksum}]:[]};
        }
        if (sql.startsWith("INSERT INTO schema_migrations")) { applied.set(params[0],params[1]); return {rows:[],rowCount:1}; }
        return {rows:[],rowCount:0};
      },
      release() {}
    };
    const pool={async connect(){return client;}};
    const first=await runPostgresMigrations(pool,{migrationsDir:dir});
    assert.deepEqual(first,{applied:["0001_first.sql","0002_second.sql"],checked:2});
    assert.equal(statements.some(x=>x.sql==="SELECT 1"),false);
    const before=statements.length;
    const second=await runPostgresMigrations(pool,{migrationsDir:dir});
    assert.deepEqual(second,{applied:[],checked:2});
    assert.equal(statements.slice(before).some(x=>x.sql==="SELECT 1;"),false);
    await writeFile(join(dir,"0001_first.sql"),"BEGIN; SELECT changed; COMMIT;\n");
    await assert.rejects(runPostgresMigrations(pool,{migrationsDir:dir}),/Applied migration checksum changed: 0001_first.sql/);
  } finally {
    await rm(dir,{recursive:true,force:true});
  }
});

test("migration runner releases its client when a migration fails", async () => {
  const dir=await mkdtemp(join(tmpdir(),"flick-migration-fail-"));
  try {
    await writeFile(join(dir,"0001_broken.sql"),"SELECT broken;");
    let released=false,rolledBack=false;
    const client={
      async query(sql){if(sql==="SELECT broken;")throw new Error("migration failed");if(sql==="ROLLBACK")rolledBack=true;return {rows:[]};},
      release(){released=true;}
    };
    await assert.rejects(runPostgresMigrations({connect:async()=>client},{migrationsDir:dir}),/migration failed/);
    assert.equal(rolledBack,true);
    assert.equal(released,true);
  } finally { await rm(dir,{recursive:true,force:true}); }
});
