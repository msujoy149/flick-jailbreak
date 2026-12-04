-- pgvector-backed semantic retrieval for explicitly saved memories.
-- The target PostgreSQL server must have the pgvector extension package installed.
BEGIN;
CREATE EXTENSION IF NOT EXISTS vector;
ALTER TABLE project_memory ADD COLUMN IF NOT EXISTS embedding vector(1536);
CREATE INDEX IF NOT EXISTS project_memory_embedding_hnsw_idx
  ON project_memory USING hnsw (embedding vector_cosine_ops)
  WHERE embedding IS NOT NULL;
COMMIT;
