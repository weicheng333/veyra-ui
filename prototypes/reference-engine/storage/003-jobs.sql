CREATE TABLE IF NOT EXISTS engine_jobs (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  source_revision TEXT NOT NULL,
  authorization_version TEXT NOT NULL,
  operation TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_digest TEXT NOT NULL,
  payload TEXT NOT NULL CHECK (json_valid(payload)),
  status TEXT NOT NULL CHECK (status IN ('queued','running','succeeded','failed','cancelled')),
  available_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  worker_id TEXT,
  lease_token TEXT,
  lease_until INTEGER,
  result TEXT CHECK (result IS NULL OR json_valid(result)),
  error TEXT CHECK (error IS NULL OR json_valid(error)),
  UNIQUE (owner_id, workspace_id, project_id, idempotency_key),
  CHECK ((status = 'running') = (worker_id IS NOT NULL)),
  CHECK ((status = 'running') = (lease_token IS NOT NULL)),
  CHECK ((status = 'running') = (lease_until IS NOT NULL)),
  CHECK ((status = 'succeeded') = (result IS NOT NULL)),
  CHECK ((status = 'failed') = (error IS NOT NULL))
) STRICT;

CREATE INDEX IF NOT EXISTS engine_jobs_ready
  ON engine_jobs (status, available_at, id);
CREATE INDEX IF NOT EXISTS engine_jobs_source
  ON engine_jobs (workspace_id, source_id, status, lease_until);
CREATE INDEX IF NOT EXISTS engine_jobs_project
  ON engine_jobs (workspace_id, project_id, status, lease_until);

CREATE TABLE IF NOT EXISTS engine_source_throttle (
  workspace_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  next_start INTEGER NOT NULL,
  PRIMARY KEY (workspace_id, source_id)
) STRICT;

CREATE TABLE IF NOT EXISTS engine_scoped_cache (
  cache_key TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  value TEXT NOT NULL CHECK (json_valid(value))
) STRICT;

CREATE INDEX IF NOT EXISTS engine_scoped_cache_scope
  ON engine_scoped_cache (owner_id,workspace_id,project_id,source_id);
