import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const MIGRATION_LOCK_KEY = "flick-jailbreak-schema-migrations-v1";

function positiveInteger(value, fallback, max) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 && parsed <= max ? parsed : fallback;
}

function databaseSsl(env) {
  const mode = String(env.DATABASE_SSL ?? (env.NODE_ENV === "production" ? "verify-full" : "disable")).toLowerCase();
  if (mode === "disable") return false;
  if (mode === "require") return { rejectUnauthorized: true };
  if (mode === "verify-full") return { rejectUnauthorized: true };
  throw new Error("DATABASE_SSL must be disable, require, or verify-full.");
}

/** Create a bounded PostgreSQL pool. The pg driver is an optional runtime peer dependency. */
export async function createPostgresPool({ env = process.env, PoolClass } = {}) {
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is required when PostgreSQL runtime is enabled.");
  let Pool = PoolClass;
  if (!Pool) {
    try {
      ({ Pool } = await import("pg"));
    } catch {
      throw new Error("PostgreSQL driver missing. Install the optional runtime peer dependency with: npm install pg");
    }
  }
  return new Pool({
    connectionString: env.DATABASE_URL,
    ssl: databaseSsl(env),
    max: positiveInteger(env.PG_POOL_MAX, 10, 100),
    idleTimeoutMillis: positiveInteger(env.PG_IDLE_TIMEOUT_MS, 30_000, 300_000),
    connectionTimeoutMillis: positiveInteger(env.PG_CONNECTION_TIMEOUT_MS, 5_000, 60_000),
    application_name: env.PG_APPLICATION_NAME ?? "flick-jailbreak-api"
  });
}

/** Apply ordered SQL migrations once, with checksums and a cross-instance advisory lock. */
export async function runPostgresMigrations(pool, { migrationsDir = resolve(here, "migrations") } = {}) {
  if (!pool || typeof pool.connect !== "function") throw new TypeError("A PostgreSQL pool with connect() is required.");
  const client = await pool.connect();
  const applied = [];
  let locked = false;
  try {
    await client.query("SELECT pg_advisory_lock(hashtext($1))", [MIGRATION_LOCK_KEY]);
    locked = true;
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      migration_name TEXT PRIMARY KEY,
      checksum_sha256 TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`);
    const names = (await readdir(migrationsDir)).filter(name => /^\d{4}_[a-z0-9_]+\.sql$/.test(name)).sort();
    for (const name of names) {
      const sql = await readFile(resolve(migrationsDir, name), "utf8");
      const checksum = createHash("sha256").update(sql).digest("hex");
      const existing = await client.query("SELECT checksum_sha256 FROM schema_migrations WHERE migration_name=$1", [name]);
      if (existing.rows[0]) {
        if (existing.rows[0].checksum_sha256 !== checksum) throw new Error(`Applied migration checksum changed: ${name}`);
        continue;
      }
      const executableSql = sql.replace(/^\s*BEGIN\s*;?/i, "").replace(/COMMIT\s*;?\s*$/i, "");
      await client.query("BEGIN");
      try {
        await client.query(executableSql);
        await client.query("INSERT INTO schema_migrations (migration_name,checksum_sha256) VALUES ($1,$2)", [name, checksum]);
        await client.query("COMMIT");
        applied.push(name);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
    return { applied, checked: names.length };
  } finally {
    if (locked) {
      try { await client.query("SELECT pg_advisory_unlock(hashtext($1))", [MIGRATION_LOCK_KEY]); } catch {}
    }
    client.release();
  }
}

export async function closePostgresPool(pool) {
  if (pool && typeof pool.end === "function") await pool.end();
}
