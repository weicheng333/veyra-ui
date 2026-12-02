CREATE TABLE IF NOT EXISTS e25_owner_confirmations (
  token_hash TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('workspace_delete', 'project_delete', 'blueprint_approve', 'blueprint_set_current', 'blueprint_withdraw')),
  request_digest TEXT NOT NULL,
  receipt_digest TEXT NOT NULL,
  target_id TEXT NOT NULL,
  target_revision INTEGER NOT NULL,
  idempotency_key TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
) STRICT;
CREATE UNIQUE INDEX IF NOT EXISTS e25_confirmation_consumed_key ON e25_owner_confirmations
  (owner_id, workspace_id, project_id, action, idempotency_key) WHERE consumed_at IS NOT NULL;
