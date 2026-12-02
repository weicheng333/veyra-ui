CREATE TABLE IF NOT EXISTS e41_analyses (
  workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, analysis_id TEXT NOT NULL,
  item_id TEXT NOT NULL, item_revision INTEGER NOT NULL, mode TEXT NOT NULL,
  revision INTEGER NOT NULL, fingerprint TEXT NOT NULL, body TEXT NOT NULL CHECK(json_valid(body)),
  PRIMARY KEY(workspace_id,project_id,analysis_id,revision)
) STRICT;
CREATE INDEX IF NOT EXISTS e41_by_item ON e41_analyses(workspace_id,project_id,item_id,item_revision,mode,revision);
CREATE TABLE IF NOT EXISTS e41_receipt_bindings (
 token_hash TEXT PRIMARY KEY, workspace_id TEXT NOT NULL, project_id TEXT NOT NULL,
 item_id TEXT NOT NULL, item_revision INTEGER NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS e41_operation_receipts (
 workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, owner_id TEXT NOT NULL, key TEXT NOT NULL,
 fingerprint TEXT NOT NULL, analysis_id TEXT NOT NULL, revision INTEGER NOT NULL,
 PRIMARY KEY(workspace_id,project_id,owner_id,key)
) STRICT;
