CREATE TABLE IF NOT EXISTS e22_sources (
  workspace_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  source_json TEXT NOT NULL CHECK (json_valid(source_json)),
  manifest_json TEXT NOT NULL CHECK (json_valid(manifest_json)),
  PRIMARY KEY (workspace_id, source_id, revision)
) STRICT;

CREATE TABLE IF NOT EXISTS e22_source_grants (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  allowed INTEGER NOT NULL CHECK (allowed IN (0, 1)),
  PRIMARY KEY (workspace_id, project_id, source_id, revision)
) STRICT;

CREATE TABLE IF NOT EXISTS e22_rights_decisions (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  target_key TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  source_revision INTEGER NOT NULL CHECK (source_revision > 0),
  grant_revision INTEGER NOT NULL CHECK (grant_revision > 0),
  status TEXT NOT NULL CHECK (status IN ('active', 'revoked')),
  body TEXT NOT NULL CHECK (json_valid(body)),
  PRIMARY KEY (workspace_id, project_id, source_id, target_key, revision)
) STRICT;
