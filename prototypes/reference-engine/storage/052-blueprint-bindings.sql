CREATE TABLE IF NOT EXISTS e52_binding_events (
  workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, binding_id TEXT NOT NULL,
  revision INTEGER NOT NULL, action TEXT NOT NULL, at TEXT NOT NULL,
  reason TEXT NOT NULL, previous TEXT CHECK(previous IS NULL OR json_valid(previous)),
  body TEXT NOT NULL CHECK(json_valid(body)),
  PRIMARY KEY(workspace_id,project_id,binding_id,revision)
) STRICT;
CREATE TABLE IF NOT EXISTS e52_current (
  workspace_id TEXT NOT NULL,project_id TEXT NOT NULL,body TEXT NOT NULL CHECK(json_valid(body)),
  PRIMARY KEY(workspace_id,project_id)
) STRICT;
CREATE TABLE IF NOT EXISTS e52_withdrawn (
  workspace_id TEXT NOT NULL,project_id TEXT NOT NULL,blueprint_id TEXT NOT NULL,
  revision INTEGER NOT NULL,PRIMARY KEY(workspace_id,project_id,blueprint_id,revision)
) STRICT;
