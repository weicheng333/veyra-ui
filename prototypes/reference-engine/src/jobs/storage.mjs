import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { validateContract } from '../contracts.mjs'

const schema = readFileSync(new URL('../../storage/003-jobs.sql', import.meta.url), 'utf8')

/** @typedef {{ ownerId: string, workspaceId: string, projectId: string }} JobScope */
/** @typedef {{ sourceId: string, sourceRevision: string, authorizationVersion: string, connectorVersion?: string }} JobSource */
/** @typedef {'submit' | 'read' | 'cancel' | 'claim' | 'complete' | 'cache-read' | 'cache-write'} AccessAction */
/** @typedef {(request: { action: AccessAction, scope: JobScope, source: JobSource, operation: string, context: unknown }) => boolean} AuthorizationPort */

export class JobError extends Error {
  constructor(code, message, requestId, retryable = false) {
    validateContract('Error', { code, message, retryable, requestId })
    super(message)
    this.name = 'JobError'
    this.code = code
    this.retryable = retryable
    this.requestId = requestId
  }

  toJSON() {
    return { code: this.code, message: this.message, retryable: this.retryable, requestId: this.requestId }
  }
}

export function jobDatabase(filename) {
  const db = new DatabaseSync(filename)
  try {
    db.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL')
    return db
  } catch (error) {
    db.close()
    throw error
  }
}

export function initializeJobsDatabase(db) {
  writeTransaction(db, () => db.exec(schema))
}

export function writeTransaction(db, action) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = action()
    db.exec('COMMIT')
    return result
  } catch (error) {
    try {
      db.exec('ROLLBACK')
    } catch {
      // SQLite may already have rolled back the transaction.
    }
    throw error
  }
}

/** @param {unknown} value */
export function checkedString(value, field, requestId) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new JobError('invalid_input', `Required field: ${field}`, requestId)
  }
  return value
}

/** @returns {JobScope} */
export function checkedScope(scope, requestId) {
  return {
    ownerId: checkedString(scope?.ownerId, 'ownerId', requestId),
    workspaceId: checkedString(scope?.workspaceId, 'workspaceId', requestId),
    projectId: checkedString(scope?.projectId, 'projectId', requestId),
  }
}

/** @returns {JobSource} */
export function checkedSource(source, requestId) {
  return {
    sourceId: checkedString(source?.sourceId, 'sourceId', requestId),
    sourceRevision: checkedString(source?.sourceRevision, 'sourceRevision', requestId),
    authorizationVersion: checkedString(source?.authorizationVersion, 'authorizationVersion', requestId),
  }
}

/** @param {JobScope} scope */
export function scopeParameters({ ownerId, workspaceId, projectId }) {
  return [ownerId, workspaceId, projectId]
}

export function authorizeAt(authorize, action, scope, source, operation, context) {
  return authorize({ action, scope, source, operation, context }) === true
}

export function ensureAuthorized(authorize, action, scope, source, operation, context, requestId) {
  if (!authorizeAt(authorize, action, scope, source, operation, context)) {
    throw new JobError('forbidden', 'The current scope or source authorization does not allow this action', requestId)
  }
}

export function validateMilliseconds(value, field, { minimum = 0 } = {}) {
  if (!Number.isSafeInteger(value) || value < minimum) throw new RangeError(`${field} must be a safe integer >= ${minimum}`)
  return value
}

export function deadline(now, delay) {
  return Math.min(now + delay, Number.MAX_SAFE_INTEGER)
}

export function canonicalJson(value, requestId) {
  function encode(input) {
    if (input === null || typeof input === 'string' || typeof input === 'boolean' || Number.isFinite(input)) {
      return JSON.stringify(input)
    }
    if (Array.isArray(input) && Object.keys(input).length === input.length) {
      // Array.from visits holes too, so a JSON value cannot silently change on round-trip.
      return `[${Array.from(input, encode).join(',')}]`
    }
    if (input && typeof input === 'object' && [null, Object.prototype].includes(Object.getPrototypeOf(input))) {
      const properties = Object.keys(input).sort().map(key => `${JSON.stringify(key)}:${encode(input[key])}`)
      return `{${properties.join(',')}}`
    }
    throw new TypeError('Expected a JSON value')
  }

  try {
    return encode(value)
  } catch {
    throw new JobError('invalid_input', 'Expected a finite JSON value', requestId)
  }
}

export function digestJsonText(text) {
  return createHash('sha256').update(text).digest('hex')
}
