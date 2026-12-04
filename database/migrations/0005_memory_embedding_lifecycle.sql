-- Track embedding lifecycle for safe, resumable historical-memory backfills.
BEGIN;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS embedding_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS embedding_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS embedding_error TEXT NULL;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS embedding_updated_at TIMESTAMPTZ NULL;
UPDATE project_memory SET embedding_status='ready',embedding_updated_at=COALESCE(embedding_updated_at,updated_at) WHERE embedding IS NOT NULL;
CREATE INDEX IF NOT EXISTS project_memory_embedding_backfill_idx
  ON project_memory (embedding_status,created_at)
  WHERE embedding IS NULL;
ALTER TABLE project_memory ADD CONSTRAINT project_memory_embedding_status_check
  CHECK (embedding_status IN ('pending','ready','failed'));
ALTER TABLE project_memory ADD CONSTRAINT project_memory_embedding_attempts_check
  CHECK (embedding_attempts >= 0);
COMMIT;
