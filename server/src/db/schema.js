export const schemaSQL = `
CREATE TABLE IF NOT EXISTS teams (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  business_unit TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS employees (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  title       TEXT NOT NULL,
  team_id     TEXT REFERENCES teams(id),
  manager_id  TEXT REFERENCES employees(id),
  active      BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS access_scopes (
  employee_id TEXT NOT NULL REFERENCES employees(id),
  scope       TEXT NOT NULL,
  PRIMARY KEY (employee_id, scope)
);

CREATE TABLE IF NOT EXISTS topics (
  id   TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS documents (
  id               TEXT PRIMARY KEY,
  title            TEXT NOT NULL,
  owner_id         TEXT REFERENCES employees(id),
  visibility_scope TEXT NOT NULL,
  source_system    TEXT NOT NULL DEFAULT 'sharepoint',
  source_url       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS document_topics (
  document_id TEXT NOT NULL REFERENCES documents(id),
  topic_id    TEXT NOT NULL REFERENCES topics(id),
  PRIMARY KEY (document_id, topic_id)
);

CREATE TABLE IF NOT EXISTS contributions (
  id          TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id),
  document_id TEXT NOT NULL REFERENCES documents(id),
  type        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Knowledge base / RAG additions ---------------------------------------------

CREATE TABLE IF NOT EXISTS projects (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  description      TEXT,
  owner_id         TEXT REFERENCES employees(id),
  visibility_scope TEXT NOT NULL DEFAULT 'public',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Content-bearing documents (uploaded/ingested) extend the existing documents
-- table. Existing metadata-only documents (Expert Finder) keep these as NULL.
ALTER TABLE documents ADD COLUMN IF NOT EXISTS project_id TEXT REFERENCES projects(id);
ALTER TABLE documents ADD COLUMN IF NOT EXISTS content    TEXT;

CREATE TABLE IF NOT EXISTS document_chunks (
  id               TEXT PRIMARY KEY,
  document_id      TEXT NOT NULL REFERENCES documents(id),
  project_id       TEXT REFERENCES projects(id),
  chunk_index      INTEGER NOT NULL,
  content          TEXT NOT NULL,
  embedding        TEXT NOT NULL,            -- JSON array of floats (model dim, e.g. 768)
  visibility_scope TEXT NOT NULL,            -- denormalized from the owning document for fast trimming
  source_format    TEXT,                     -- txt | md | pdf | docx | xlsx | paste
  token_count      INTEGER,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chunks_scope ON document_chunks(visibility_scope);
CREATE INDEX IF NOT EXISTS idx_chunks_project ON document_chunks(project_id);
`;
