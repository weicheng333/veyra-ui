import { randomUUID } from 'node:crypto'
import {
  JobError,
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
} from '../jobs/storage.mjs'

/**
 * @param {string} filename
 * @param {{ authorize?: import('../jobs/storage.mjs').AuthorizationPort, now?: () => number }} [options]
 */
export function openScopedCache(filename, { authorize, now = Date.now } = {}) {
  if (typeof authorize !== 'function') throw new TypeError('Cache requires an authorization port')
  const db = jobDatabase(filename)

  try {
    initializeJobsDatabase(db)
    const read = db.prepare('SELECT value, expires_at FROM engine_scoped_cache WHERE cache_key = ?')
    const remove = db.prepare('DELETE FROM engine_scoped_cache WHERE cache_key = ?')
    const write = db.prepare(`INSERT INTO engine_scoped_cache
      (cache_key, owner_id, workspace_id, project_id, source_id, expires_at, value)
      VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(cache_key) DO UPDATE
      SET expires_at = excluded.expires_at, value = excluded.value`)
    const purgeProject = db.prepare(`DELETE FROM engine_scoped_cache
      WHERE owner_id = ? AND workspace_id = ? AND project_id = ?`)
    const purgeProjectSource = db.prepare(`DELETE FROM engine_scoped_cache
      WHERE owner_id = ? AND workspace_id = ? AND project_id = ? AND source_id = ?`)
    const time = () => validateMilliseconds(now(), 'now')

    function identify(scope, input, requestId) {
      const boundScope = checkedScope(scope, requestId)
      const cacheSource = checkedSource(input?.source, requestId)
      const source = {
        ...cacheSource,
        connectorVersion: checkedString(input.source.connectorVersion, 'connectorVersion', requestId),
      }
      const platform = checkedString(input.platform, 'platform', requestId)
      const operation = checkedString(input.operation, 'operation', requestId)
      const context = JSON.parse(canonicalJson({ platform, query: input.query }, requestId))
      const key = digestJsonText(canonicalJson({ scope: boundScope, source, operation, context }, requestId))
      return { key, scope: boundScope, source, operation, context }
    }

    return {
      /** @param {{ ttlMs?: number, requestId?: string }} [options] */
      put(scope, input, value, options = {}) {
        const { ttlMs, requestId = randomUUID() } = options
        if (!Number.isSafeInteger(ttlMs) || ttlMs < 1) {
          throw new JobError('invalid_input', 'Cache ttlMs must be a positive integer', requestId)
        }
        const entry = identify(scope, input, requestId)
        const body = canonicalJson(value, requestId)

        return writeTransaction(db, () => {
          ensureAuthorized(authorize, 'cache-write', entry.scope, entry.source, entry.operation, entry.context, requestId)
          const expiresAt = deadline(time(), ttlMs)
          write.run(entry.key, ...scopeParameters(entry.scope), entry.source.sourceId, expiresAt, body)
          return { expiresAt }
        })
      },

      get(scope, input, requestId = randomUUID()) {
        const entry = identify(scope, input, requestId)
        return writeTransaction(db, () => {
          ensureAuthorized(authorize, 'cache-read', entry.scope, entry.source, entry.operation, entry.context, requestId)
          const row = read.get(entry.key)
          if (!row) return null
          if (typeof row.value !== 'string' || typeof row.expires_at !== 'number') {
            throw new Error('Invalid scoped cache row')
          }
          if (row.expires_at <= time()) {
            remove.run(entry.key)
            return null
          }
          return { value: JSON.parse(row.value), expiresAt: row.expires_at }
        })
      },

      // Internal maintenance port. The trusted caller supplies the affected project and source.
      /** @param {{ sourceId?: string, requestId?: string }} [options] */
      purgeScope(scope, options = {}) {
        const { sourceId, requestId = randomUUID() } = options
        const params = scopeParameters(checkedScope(scope, requestId))
        if (sourceId === undefined) return purgeProject.run(...params).changes
        return purgeProjectSource.run(...params, checkedString(sourceId, 'sourceId', requestId)).changes
      },

      close() { db.close() },
    }
  } catch (error) {
    db.close()
    throw error
  }
}
