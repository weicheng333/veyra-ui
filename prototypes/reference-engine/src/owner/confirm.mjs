import { createHash, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'

const schema = readFileSync(new URL('../../storage/005-confirmations.sql', import.meta.url), 'utf8')
const sha256 = text => createHash('sha256').update(text).digest('hex')

function canonical(value) {
  if (value === undefined || value === null || typeof value !== 'object') return JSON.stringify(value)
  return '{' + Object.keys(value).filter(key => value[key] !== undefined).sort()
    .map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}'
}

export function deletionRequest(action, input, ownerId) {
  const workspaceId = action === 'workspace_delete' ? input.id : input.workspaceId
  const projectId = action === 'project_delete' ? input.id : undefined
  const target = { id: input.id, revision: input.expectedRevision }
  const requestDigest = sha256(canonical({ operation: action, args: input, ownerId, workspaceId, projectId }))
  return { action, ownerId, workspaceId, projectId, target, requestDigest }
}

export function blueprintConfirmationRequest(action,input,scope) {
  const {ownerId,workspaceId,projectId}=scope
  const requestDigest=sha256(canonical({operation:action,args:input,ownerId,workspaceId,projectId}))
  return {action,ownerId,workspaceId,projectId,target:input.blueprintRef,requestDigest}
}

export const confirmationReceiptDigest=input=>sha256(canonical(input))

const partition = binding => [binding.ownerId, binding.workspaceId, binding.projectId ?? '', binding.action]

/** @param {import('node:sqlite').DatabaseSync} db */
export function createOwnerConfirmation(db, { now = Date.now, ttlMs = 60_000 } = {}) {
  if (!Number.isSafeInteger(ttlMs) || ttlMs <= 0 || ttlMs > 300_000) throw new RangeError('Invalid confirmation TTL')
  db.exec('BEGIN IMMEDIATE')
  try {
    const previous=db.prepare("SELECT sql FROM sqlite_master WHERE name='e25_owner_confirmations'").get()
    const legacy=previous && !String(previous.sql).includes("'blueprint_approve'")
    if(legacy) {
      db.exec('DROP INDEX IF EXISTS e25_confirmation_consumed_key; ALTER TABLE e25_owner_confirmations RENAME TO e25_confirmation_legacy')
    }
    db.exec(schema)
    if(legacy) db.exec('INSERT INTO e25_owner_confirmations SELECT * FROM e25_confirmation_legacy; DROP TABLE e25_confirmation_legacy')
    db.exec('COMMIT')
  } catch(error) {
    db.exec('ROLLBACK')
    throw error
  }
  const insert = db.prepare(`
    INSERT INTO e25_owner_confirmations VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
  `)
  const consume = db.prepare(`
    UPDATE e25_owner_confirmations SET consumed_at = ?
    WHERE token_hash = ? AND owner_id = ? AND workspace_id = ? AND project_id = ? AND action = ?
      AND request_digest = ? AND target_id = ? AND target_revision = ?
      AND consumed_at IS NULL AND expires_at > ?
  `)
  const discard = db.prepare('DELETE FROM e25_owner_confirmations WHERE token_hash = ? AND consumed_at IS NULL')
  const expire = db.prepare('DELETE FROM e25_owner_confirmations WHERE expires_at <= ? AND consumed_at IS NULL')

  return {
    consumeConfirmation(connection, binding) {
      if (connection !== db || typeof binding.confirmation !== 'string') return false
      const current = now()
      return consume.run(current, sha256(binding.confirmation), ...partition(binding),
        binding.requestDigest, binding.target.id, binding.target.revision, current).changes === 1
    },

    // Invoked only in the privileged manager after an OS-mediated approval.
    withConfirmation(binding, input, idempotencyKey, submit) {
      expire.run(now())
      const confirmation = randomBytes(32).toString('base64url')
      const tokenHash = sha256(confirmation)
      const request = { ...input, confirmation }
      insert.run(tokenHash, ...partition(binding), binding.requestDigest, sha256(canonical(request)),
        binding.target.id, binding.target.revision, idempotencyKey, now() + ttlMs)
      try {
        return submit(request)
      } finally {
        discard.run(tokenHash)
      }
    },

    readReceipt(binding, idempotencyKey) {
      const row = db.prepare(`
        SELECT confirmation.request_digest, receipt.response
        FROM e25_owner_confirmations confirmation
        JOIN e21_operation_receipts receipt ON
          confirmation.owner_id = receipt.owner_id AND confirmation.workspace_id = receipt.workspace_id
          AND confirmation.project_id = receipt.project_id AND confirmation.action = receipt.operation
          AND confirmation.idempotency_key = receipt.idempotency_key
          AND confirmation.receipt_digest = receipt.request_digest
        WHERE confirmation.owner_id = ? AND confirmation.workspace_id = ?
          AND confirmation.project_id = ? AND confirmation.action = ?
          AND confirmation.idempotency_key = ? AND confirmation.consumed_at IS NOT NULL
      `).get(...partition(binding), idempotencyKey)
      if (!row) return undefined
      if (row.request_digest !== binding.requestDigest) return null
      return JSON.parse(String(row.response))
    },
  }
}
