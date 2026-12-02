CREATE TRIGGER IF NOT EXISTS e26_workspace_archive
AFTER UPDATE OF status ON e21_workspaces WHEN NEW.status='archived' AND OLD.status='active'
BEGIN
  DELETE FROM engine_scoped_cache WHERE workspace_id=NEW.id AND owner_id=NEW.owner_id;
  UPDATE engine_jobs SET status='cancelled',worker_id=NULL,lease_token=NULL,lease_until=NULL
    WHERE workspace_id=NEW.id AND owner_id=NEW.owner_id AND status IN ('queued','running');
END;

CREATE TRIGGER IF NOT EXISTS e26_project_archive
AFTER UPDATE OF status ON e21_projects WHEN NEW.status='archived' AND OLD.status='active'
BEGIN
  DELETE FROM engine_scoped_cache WHERE workspace_id=NEW.workspace_id AND project_id=NEW.id;
  UPDATE engine_jobs SET status='cancelled',worker_id=NULL,lease_token=NULL,lease_until=NULL
    WHERE workspace_id=NEW.workspace_id AND project_id=NEW.id AND status IN ('queued','running');
END;

CREATE TRIGGER IF NOT EXISTS e26_decision_revoked
AFTER INSERT ON e22_rights_decisions WHEN NEW.status='revoked'
BEGIN
  DELETE FROM engine_scoped_cache
    WHERE workspace_id=NEW.workspace_id AND project_id=NEW.project_id AND source_id=NEW.source_id;
END;

CREATE TRIGGER IF NOT EXISTS e26_project_source_revoked
AFTER INSERT ON e22_source_grants WHEN NEW.allowed=0
BEGIN
  DELETE FROM engine_scoped_cache
    WHERE workspace_id=NEW.workspace_id AND project_id=NEW.project_id AND source_id=NEW.source_id;
END;

CREATE TRIGGER IF NOT EXISTS e26_source_unavailable
AFTER INSERT ON e22_sources WHEN json_extract(NEW.source_json,'$.status') IN ('revoked','suspended')
BEGIN
  DELETE FROM engine_scoped_cache WHERE workspace_id=NEW.workspace_id AND source_id=NEW.source_id;
END;
