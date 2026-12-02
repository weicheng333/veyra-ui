CREATE TABLE IF NOT EXISTS e40_assets (
  workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, asset_id TEXT NOT NULL,
  revision INTEGER NOT NULL, source_id TEXT NOT NULL, body TEXT NOT NULL CHECK(json_valid(body)),
  target TEXT NOT NULL CHECK(json_valid(target)), decision_revision INTEGER NOT NULL,
  bytes BLOB, PRIMARY KEY(workspace_id,project_id,asset_id)
) STRICT;
CREATE TABLE IF NOT EXISTS e40_asset_receipts (
  workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, owner_id TEXT NOT NULL,
  key TEXT NOT NULL, request_digest TEXT NOT NULL, asset_id TEXT NOT NULL,
  PRIMARY KEY(workspace_id,project_id,owner_id,key)
) STRICT;
CREATE TABLE IF NOT EXISTS e40_deliveries (
  token_hash TEXT PRIMARY KEY, workspace_id TEXT NOT NULL, project_id TEXT NOT NULL,
  owner_id TEXT NOT NULL, host_id TEXT NOT NULL, asset_id TEXT NOT NULL, revision INTEGER NOT NULL,
  digest TEXT NOT NULL, mime TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('ticket','receipt')),
  expires INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0
) STRICT;
CREATE TRIGGER IF NOT EXISTS e40_revoke_project_assets
AFTER INSERT ON e22_source_grants WHEN NEW.allowed=0
BEGIN
  UPDATE e40_assets SET body=json_set(body,'$.status','revoked'),bytes=NULL
  WHERE workspace_id=NEW.workspace_id AND project_id=NEW.project_id AND source_id=NEW.source_id
    AND json_extract(body,'$.status')='ready';
END;

CREATE TRIGGER IF NOT EXISTS e40_disable_source_assets
AFTER INSERT ON e22_sources WHEN json_extract(NEW.source_json,'$.status') IN ('revoked','suspended')
BEGIN
  UPDATE e40_assets SET body=json_set(body,'$.status',
      CASE json_extract(NEW.source_json,'$.status') WHEN 'revoked' THEN 'revoked' ELSE 'stale' END),bytes=NULL
  WHERE workspace_id=NEW.workspace_id AND source_id=NEW.source_id AND json_extract(body,'$.status')='ready';
END;

CREATE TRIGGER IF NOT EXISTS e40_revoke_decision_assets
AFTER INSERT ON e22_rights_decisions WHEN NEW.status='revoked'
BEGIN
  UPDATE e40_assets SET body=json_set(body,'$.status','revoked'),bytes=NULL
  WHERE workspace_id=NEW.workspace_id AND project_id=NEW.project_id AND source_id=NEW.source_id
    AND json_extract(body,'$.status')='ready'
    AND (
      (json_extract(target,'$.externalId') IS NULL AND json_extract(NEW.target_key,'$[0]')='file'
       AND asset_id=json_extract(NEW.target_key,'$[1]') AND revision=json_extract(NEW.target_key,'$[2]'))
      OR (json_extract(NEW.target_key,'$[0]')='external-asset'
       AND asset_id=json_extract(NEW.target_key,'$[3]') AND revision=json_extract(NEW.target_key,'$[4]'))
      OR (json_extract(NEW.target_key,'$[0]')='external'
       AND json_extract(target,'$.externalId')=json_extract(NEW.target_key,'$[1]')
       AND json_extract(target,'$.sourceRevision')=json_extract(NEW.target_key,'$[2]'))
    );
END;
