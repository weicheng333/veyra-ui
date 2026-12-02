CREATE TABLE IF NOT EXISTS e24_items (
  workspace_id TEXT NOT NULL, item_id TEXT NOT NULL, revision INTEGER NOT NULL,
  target TEXT NOT NULL CHECK(json_valid(target)), body TEXT NOT NULL CHECK(json_valid(body)),
  PRIMARY KEY(workspace_id,item_id,revision)
) STRICT;
CREATE TABLE IF NOT EXISTS e24_bindings (
  workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, item_id TEXT NOT NULL,
  item_revision INTEGER NOT NULL, decision_revision INTEGER NOT NULL,
  identity TEXT NOT NULL, body TEXT NOT NULL CHECK(json_valid(body)),
  PRIMARY KEY(workspace_id, project_id, item_id, item_revision),
  FOREIGN KEY(workspace_id,item_id,item_revision) REFERENCES e24_items(workspace_id,item_id,revision)
) STRICT;
CREATE INDEX IF NOT EXISTS e24_binding_lookup ON e24_bindings(workspace_id,project_id,identity,item_revision);
CREATE TABLE IF NOT EXISTS e24_receipts (
  workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, owner_id TEXT NOT NULL,
  key TEXT NOT NULL, request TEXT NOT NULL, item_id TEXT NOT NULL, item_revision INTEGER NOT NULL,
  PRIMARY KEY(workspace_id,project_id,owner_id,key)
) STRICT;
