CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS agent_memory (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id   UUID,
  agent_type  TEXT NOT NULL,
  content     TEXT NOT NULL,
  embedding   vector(768),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  tags        TEXT[] NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS agent_memory_client_idx ON agent_memory(client_id);
CREATE INDEX IF NOT EXISTS agent_memory_embedding_idx ON agent_memory
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

CREATE TABLE IF NOT EXISTS agent_approval_queue (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id     TEXT NOT NULL UNIQUE,
  agent_type  TEXT NOT NULL,
  action_type TEXT NOT NULL,
  payload     JSONB NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
