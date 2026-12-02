CREATE TABLE IF NOT EXISTS e21_definition_snapshots (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision >= 1),
  body TEXT NOT NULL CHECK (json_valid(body)),
  PRIMARY KEY (workspace_id, project_id, product_id, revision),
  FOREIGN KEY (workspace_id, project_id) REFERENCES e21_projects(workspace_id, id)
) STRICT;

CREATE TABLE IF NOT EXISTS e21_definition_ids (
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('feature', 'page')),
  id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  PRIMARY KEY (workspace_id, project_id, kind, id),
  FOREIGN KEY (workspace_id, project_id) REFERENCES e21_projects(workspace_id, id)
) STRICT;
