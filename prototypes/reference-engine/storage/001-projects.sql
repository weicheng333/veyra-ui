CREATE TABLE IF NOT EXISTS e21_workspaces (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision >= 1),
  status TEXT NOT NULL CHECK (status IN ('active', 'archived', 'deleted'))
) STRICT;

CREATE TABLE IF NOT EXISTS e21_projects (
  workspace_id TEXT NOT NULL REFERENCES e21_workspaces(id),
  id TEXT NOT NULL,
  name TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision >= 1),
  status TEXT NOT NULL CHECK (status IN ('active', 'archived', 'deleted')),
  PRIMARY KEY (workspace_id, id)
) STRICT;

CREATE TABLE IF NOT EXISTS e21_operation_receipts (
  owner_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_digest TEXT NOT NULL,
  response TEXT NOT NULL CHECK (json_valid(response)),
  PRIMARY KEY (owner_id, workspace_id, project_id, operation, idempotency_key)
) STRICT;

CREATE TABLE IF NOT EXISTS e21_cleanup_intents (
  workspace_id TEXT NOT NULL REFERENCES e21_workspaces(id),
  project_id TEXT NOT NULL,
  target_revision INTEGER NOT NULL CHECK (target_revision >= 1),
  PRIMARY KEY (workspace_id, project_id)
) STRICT;
