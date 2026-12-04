-- Memory intelligence and governance controls. No automatic deletion is performed.
BEGIN;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS importance REAL NOT NULL DEFAULT 0.5 CHECK (importance >= 0 AND importance <= 1);
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS confidence REAL NOT NULL DEFAULT 0.8 CHECK (confidence >= 0 AND confidence <= 1);
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS content_hash CHAR(64);
CREATE INDEX IF NOT EXISTS project_memory_governance_idx ON project_memory(user_id,project_id,archived,expires_at,importance DESC);
CREATE INDEX IF NOT EXISTS project_memory_content_hash_idx ON project_memory(user_id,project_id,content_hash) WHERE content_hash IS NOT NULL;
CREATE TABLE IF NOT EXISTS memory_audit (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  memory_id TEXT,
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS memory_audit_owner_time_idx ON memory_audit(user_id,created_at DESC);
COMMIT;
