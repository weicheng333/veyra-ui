import { randomUUID } from 'node:crypto'
import { validateContract } from '../contracts.mjs'
import {
  JobError,
  authorizeAt,
  canonicalJson,
  checkedScope,
  checkedSource,
  checkedString,
  deadline,
  digestJsonText,
  ensureAuthorized,
  initializeJobsDatabase,
  jobDatabase,
  scopeParameters,
  validateMilliseconds,
  writeTransaction,
} from './storage.mjs'

export { JobError } from './storage.mjs'

function scopeOf(row) {
  return { ownerId: row.owner_id, workspaceId: row.workspace_id, projectId: row.project_id }
}

function sourceOf(row) {
  return {
    sourceId: row.source_id,
    sourceRevision: row.source_revision,
    authorizationVersion: row.authorization_version,
  }
}

function jobResponse(row) {
  const job = { jobId: row.id, status: row.status }
  if (row.status === 'succeeded') job.result = JSON.parse(row.result)
  if (row.status === 'failed') job.error = validateContract('Error', JSON.parse(row.error))
  return job
}

const terminalAuthorizationError = jobId =>
  new JobError('forbidden', 'Job authorization is no longer valid', jobId).toJSON()

function initializeStatements(db) {
  return {
    read: db.prepare('SELECT * FROM engine_jobs WHERE id = ?'),
    scoped: db.prepare(`SELECT * FROM engine_jobs WHERE id = ?
      AND owner_id = ? AND workspace_id = ? AND project_id = ?`),
    receipt: db.prepare(`SELECT * FROM engine_jobs WHERE owner_id = ?
      AND workspace_id = ? AND project_id = ? AND idempotency_key = ?`),
    submit: db.prepare(`INSERT INTO engine_jobs
      (id, owner_id, workspace_id, project_id, source_id, source_revision, authorization_version,
       operation, idempotency_key, request_digest, payload, status, available_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'queued', ?)`),
    ready: db.prepare(`SELECT * FROM engine_jobs WHERE status = 'queued'
      AND available_at <= ? ORDER BY available_at, rowid`),
    expired: db.prepare("SELECT * FROM engine_jobs WHERE status = 'running' AND lease_until <= ?"),
    claim: db.prepare(`UPDATE engine_jobs SET status = 'running', attempts = attempts + 1,
      worker_id = ?, lease_token = ?, lease_until = ? WHERE id = ?`),
    renew: db.prepare('UPDATE engine_jobs SET lease_until = ? WHERE id = ?'),
    transition: db.prepare(`UPDATE engine_jobs SET status = ?, available_at = ?,
      worker_id = NULL, lease_token = NULL, lease_until = NULL, result = ?, error = ? WHERE id = ?`),
    activeSource: db.prepare(`SELECT count(*) AS count FROM engine_jobs WHERE status = 'running'
      AND workspace_id = ? AND source_id = ? AND lease_until > ?`),
    activeProject: db.prepare(`SELECT count(*) AS count FROM engine_jobs WHERE status = 'running'
      AND workspace_id = ? AND project_id = ? AND lease_until > ?`),
    sourceThrottle: db.prepare('SELECT next_start FROM engine_source_throttle WHERE workspace_id = ? AND source_id = ?'),
    pushThrottle: db.prepare(`INSERT INTO engine_source_throttle (workspace_id, source_id, next_start)
      VALUES (?, ?, ?) ON CONFLICT(workspace_id, source_id) DO UPDATE
      SET next_start = max(next_start, excluded.next_start)`),
  }
}

/**
 * @param {string} filename
 * @param {{
 *   authorize?: import('./storage.mjs').AuthorizationPort,
 *   now?: () => number,
 *   leaseMs?: number,
 *   maxAttempts?: number,
 *   backoffBaseMs?: number,
 *   maxBackoffMs?: number,
 *   maxRunningPerSource?: number,
 *   maxRunningPerProject?: number,
 *   minSourceIntervalMs?: number
 * }} [options]
 */
export function openJobQueue(filename, {
  authorize,
  now = Date.now,
  leaseMs = 30_000,
  maxAttempts = 3,
  backoffBaseMs = 1_000,
  maxBackoffMs = 10_000,
  maxRunningPerSource = 2,
  maxRunningPerProject = 4,
  minSourceIntervalMs = 0,
} = {}) {
  if (typeof authorize !== 'function') throw new TypeError('Job queue requires an authorization port')
  for (const [field, value] of Object.entries({ leaseMs, maxAttempts, backoffBaseMs,
    maxBackoffMs, maxRunningPerSource, maxRunningPerProject })) {
    validateMilliseconds(value, field, { minimum: 1 })
  }
  validateMilliseconds(minSourceIntervalMs, 'minSourceIntervalMs')

  const db = jobDatabase(filename)
  try {
    initializeJobsDatabase(db)
    const sql = initializeStatements(db)
    const time = () => validateMilliseconds(now(), 'now')

    function transition(row, status, at, { result = null, error = null } = {}) {
      sql.transition.run(status, at, result, error === null ? null : JSON.stringify(error), row.id)
      return jobResponse(sql.read.get(row.id))
    }

    function requireLease(lease, at) {
      const row = typeof lease?.jobId === 'string' ? sql.read.get(lease.jobId) : undefined
      if (!row || row.status !== 'running' || row.worker_id !== lease.workerId ||
          row.lease_token !== lease.token || row.lease_until <= at) {
        throw new JobError('conflict', 'The job lease is expired or no longer held by this worker', randomUUID())
      }
      return row
    }

    function live(row, action) {
      return authorizeAt(authorize, action, scopeOf(row), sourceOf(row), row.operation, JSON.parse(row.payload))
    }

    function requireVisible(scope, jobId, action, requestId) {
      const row = sql.scoped.get(jobId, ...scopeParameters(scope))
      if (!row || !live(row, action)) throw new JobError('not_found', 'Job not found in the current scope', requestId)
      return row
    }

    function backoff(attempts) {
      return Math.min(maxBackoffMs, backoffBaseMs * 2 ** (attempts - 1))
    }

    function failOrRetry(row, error, retryAt, at) {
      if (row.attempts >= maxAttempts || !error.retryable ||
          ['forbidden', 'unauthenticated', 'revoked', 'not_found'].includes(error.code)) {
        return transition(row, 'failed', at, { error })
      }
      return transition(row, 'queued', retryAt)
    }

    function recoverExpired(at) {
      for (const row of sql.expired.all(at)) {
        if (!live(row, 'claim')) {
          transition(row, 'failed', at, { error: terminalAuthorizationError(row.id) })
          continue
        }
        const error = new JobError('source_unavailable', 'Worker lease expired before completion', row.id, true).toJSON()
        failOrRetry(row, error, deadline(row.lease_until, backoff(row.attempts)), at)
      }
    }

    return {
      submit(scope, input, requestId = randomUUID()) {
        const boundScope = checkedScope(scope, requestId)
        const source = checkedSource(input?.source, requestId)
        const operation = checkedString(input?.operation, 'operation', requestId)
        const key = checkedString(input?.idempotencyKey, 'idempotencyKey', requestId)
        const payload = canonicalJson(input.payload, requestId)
        const digest = digestJsonText(payload)
        if (input.requestDigest !== undefined && input.requestDigest !== digest) {
          throw new JobError('invalid_input', 'Request digest does not match canonical payload', requestId)
        }

        return writeTransaction(db, () => {
          ensureAuthorized(authorize, 'submit', boundScope, source, operation, JSON.parse(payload), requestId)
          const params = [...scopeParameters(boundScope), key]
          const previous = sql.receipt.get(...params)
          if (previous) {
            if (previous.request_digest !== digest || previous.payload !== payload || previous.operation !== operation ||
                previous.source_id !== source.sourceId || previous.source_revision !== source.sourceRevision ||
                previous.authorization_version !== source.authorizationVersion) {
              throw new JobError('conflict', 'Idempotency key is bound to a different request', requestId)
            }
            ensureAuthorized(authorize, 'read', boundScope, source, operation, JSON.parse(payload), requestId)
            return jobResponse(previous)
          }

          const id = randomUUID()
          sql.submit.run(id, ...scopeParameters(boundScope), source.sourceId, source.sourceRevision,
            source.authorizationVersion, operation, key, digest, payload, time())
          return jobResponse(sql.read.get(id))
        })
      },

      get(scope, id, requestId = randomUUID()) {
        const boundScope = checkedScope(scope, requestId)
        return writeTransaction(db, () => jobResponse(requireVisible(
          boundScope, checkedString(id, 'jobId', requestId), 'read', requestId,
        )))
      },

      cancel(scope, id, requestId = randomUUID()) {
        const boundScope = checkedScope(scope, requestId)
        return writeTransaction(db, () => {
          const row = requireVisible(boundScope, checkedString(id, 'jobId', requestId), 'cancel', requestId)
          if (row.status === 'queued' || row.status === 'running') {
            return transition(row, 'cancelled', time())
          }
          return { jobId: row.id, status: row.status }
        })
      },

      // Internal worker entry points. Only the worker service receives the lease token.
      claim(workerId, jobId = undefined) {
        checkedString(workerId, 'workerId', randomUUID())
        return writeTransaction(db, () => {
          const at = time()
          recoverExpired(at)

          for (const row of sql.ready.all(at)) {
            if (jobId !== undefined && row.id !== jobId) continue
            if (!live(row, 'claim')) {
              transition(row, 'failed', at, { error: terminalAuthorizationError(row.id) })
              continue
            }
            const sourceArgs = [row.workspace_id, row.source_id]
            const nextStart = sql.sourceThrottle.get(...sourceArgs)?.next_start ?? 0
            if (nextStart > at || sql.activeSource.get(...sourceArgs, at).count >= maxRunningPerSource ||
                sql.activeProject.get(row.workspace_id, row.project_id, at).count >= maxRunningPerProject) continue

            const token = randomUUID()
            const leaseUntil = deadline(at, leaseMs)
            sql.claim.run(workerId, token, leaseUntil, row.id)
            if (minSourceIntervalMs) sql.pushThrottle.run(...sourceArgs, deadline(at, minSourceIntervalMs))
            return {
              lease: { jobId: row.id, workerId, token, expiresAt: leaseUntil },
              job: {
                jobId: row.id,
                scope: scopeOf(row),
                source: sourceOf(row),
                operation: row.operation,
                requestDigest: row.request_digest,
                payload: JSON.parse(row.payload),
                attempt: row.attempts + 1,
              },
            }
          }
          return null
        })
      },

      renew(lease) {
        return writeTransaction(db, () => {
          const at = time()
          const row = requireLease(lease, at)
          if (!live(row, 'claim')) throw new JobError('forbidden', 'Job authorization is no longer valid', row.id)
          const expiresAt = Math.max(row.lease_until, deadline(at, leaseMs))
          sql.renew.run(expiresAt, row.id)
          return { jobId: row.id, workerId: row.worker_id, token: row.lease_token, expiresAt }
        })
      },

      complete(lease, result) {
        return writeTransaction(db, () => {
          const at = time()
          const row = requireLease(lease, at)
          if (!live(row, 'complete')) {
            return transition(row, 'failed', at, { error: terminalAuthorizationError(row.id) })
          }
          return transition(row, 'succeeded', at, { result: canonicalJson(result, row.id) })
        })
      },

      readLease(lease) {
        return writeTransaction(db, () => {
          const row = requireLease(lease, time())
          return { scope: scopeOf(row), payload: JSON.parse(row.payload) }
        })
      },

      fail(lease, failure, { retryAfterMs = 0 } = {}) {
        return writeTransaction(db, () => {
          const at = time()
          const row = requireLease(lease, at)
          if (!live(row, 'complete')) {
            return transition(row, 'failed', at, { error: terminalAuthorizationError(row.id) })
          }
          let error
          try {
            validateMilliseconds(retryAfterMs, 'retryAfterMs')
            error = validateContract('Error', JSON.parse(canonicalJson(failure, row.id)))
          } catch {
            throw new JobError('invalid_input', 'Expected a contract Error and a non-negative Retry-After', row.id)
          }
          if (error.code === 'rate_limited' && retryAfterMs > 0) {
            sql.pushThrottle.run(row.workspace_id, row.source_id, deadline(at, retryAfterMs))
          }
          const retryAt = deadline(at, Math.max(backoff(row.attempts), retryAfterMs))
          return failOrRetry(row, error, retryAt, at)
        })
      },

      close() { db.close() },
    }
  } catch (error) {
    db.close()
    throw error
  }
}
