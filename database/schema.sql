-- Elucid Neon / PostgreSQL schema
-- Run this in your Neon SQL editor (or via psql) before using the persistence API routes.
-- Only saved briefs and client confirmations are stored. Client messages are NOT stored.

CREATE TABLE IF NOT EXISTS saved_briefs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_type TEXT NOT NULL,
  findings JSONB NOT NULL,
  score JSONB NOT NULL,
  risks JSONB NOT NULL,
  questions JSONB NOT NULL,
  conflicts JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brief_id UUID REFERENCES saved_briefs(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_saved_briefs_created_at ON saved_briefs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_confirmations_brief_id ON confirmations(brief_id);
