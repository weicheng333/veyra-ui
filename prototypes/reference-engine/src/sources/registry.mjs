import { readFileSync } from 'node:fs'
import { validateContract } from '../contracts.mjs'

const schema = readFileSync(new URL('../../storage/002-rights.sql', import.meta.url), 'utf8')
const channels = new Set(['api', 'mcp', 'web', 'file'])
const actions = new Set(['search', 'inspect', 'fetch'])
const transitions = {
  pending: ['enabled', 'revoked'],
  enabled: ['suspended', 'revoked'],
  suspended: ['revoked'],
  revoked: [],
}

export class RightsError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'RightsError'
    this.code = code
    this.retryable = false
  }
}

export function checkedContract(name, value) {
  try {
    return validateContract(name, value)
  } catch (error) {
    if (error.code !== 'INVALID_PAYLOAD') throw error
    throw new RightsError('invalid_input', `Invalid ${name}`)
  }
}

export function requiredString(value, name) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new RightsError('invalid_input', `${name} must be a non-empty string`)
  }
  return value
}

export function checkRevision(actual, expected) {
  if (!Number.isSafeInteger(expected) || expected < 0) {
    throw new RightsError('invalid_input', 'Invalid expected revision')
  }
  if (actual !== expected) throw new RightsError('conflict', 'The stored revision changed')
}

export function transaction(db, operation, write = true) {
  db.exec(write ? 'BEGIN IMMEDIATE' : 'BEGIN')
  try {
    const result = operation()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function publicSource(source) {
  const { credentialRef, ...visible } = source
  return visible
}

export function createSourceRegistry(db, { authorizeScope, authorizeConnector }) {
  if (typeof authorizeScope !== 'function' || typeof authorizeConnector !== 'function') {
    throw new TypeError('Trusted scope and connector authorization ports are required')
  }
  db.exec('PRAGMA busy_timeout = 5000')
  transaction(db, () => db.exec(schema))

  const selectSource = db.prepare(`
    SELECT source_json, manifest_json FROM e22_sources
    WHERE workspace_id = ? AND source_id = ? ORDER BY revision DESC LIMIT 1
  `)
  const insertSource = db.prepare('INSERT INTO e22_sources VALUES (?, ?, ?, ?, ?)')
  const selectGrant = db.prepare(`
    SELECT revision, allowed FROM e22_source_grants
    WHERE workspace_id = ? AND project_id = ? AND source_id = ? ORDER BY revision DESC LIMIT 1
  `)
  const insertGrant = db.prepare('INSERT INTO e22_source_grants VALUES (?, ?, ?, ?, ?)')

  function authorize(scope, mode, project = true) {
    const trustedScope = {
      ownerId: requiredString(scope?.ownerId, 'ownerId'),
      workspaceId: requiredString(scope?.workspaceId, 'workspaceId'),
      ...(project ? { projectId: requiredString(scope?.projectId, 'projectId') } : {}),
    }
    if (authorizeScope(Object.freeze(trustedScope), mode) !== true) {
      throw new RightsError('not_found', 'Scope is unavailable')
    }
    return trustedScope
  }

  function readSource(workspaceId, sourceId) {
    const row = selectSource.get(workspaceId, requiredString(sourceId, 'sourceId'))
    if (!row) throw new RightsError('not_found', 'Source is unavailable')
    return { source: JSON.parse(row.source_json), manifest: JSON.parse(row.manifest_json) }
  }

  function saveSource(workspaceId, source, manifest) {
    insertSource.run(workspaceId, source.id, source.revision, JSON.stringify(source), JSON.stringify(manifest))
    return publicSource(source)
  }

  function rejectUnavailable(source) {
    if (source.status === 'revoked') throw new RightsError('revoked', 'Source permission was revoked')
    if (source.status !== 'enabled') throw new RightsError('forbidden', 'Source is not enabled')
  }

  // Call inside the caller's transaction when checking a related decision or performing a write.
  function resolveInTransaction(scope, sourceId, requestedAction, locator, channel) {
    requiredString(sourceId, 'sourceId')
    const grant = selectGrant.get(scope.workspaceId, scope.projectId, sourceId)
    if (!grant) throw new RightsError('not_found', 'Source is unavailable in this project')
    if (!grant.allowed) throw new RightsError('revoked', 'Project source permission was revoked')
    const { source, manifest } = readSource(scope.workspaceId, sourceId)
    rejectUnavailable(source)
    if ((channel === 'external' && source.channel === 'file') ||
        (channel === 'file' && source.channel !== 'file')) {
      throw new RightsError('forbidden', 'Source does not match the origin')
    }
    // Evidence can establish link rights for a search-only connector without implying inspect or fetch access.
    const action = requestedAction ??
      ['inspect', 'fetch', 'search'].find(candidate => source.capabilities.includes(candidate))
    if (!source.capabilities.includes(action)) throw new RightsError('forbidden', 'Source does not support this action')
    if (authorizeConnector({
      scope,
      source: publicSource(source),
      action,
      locator,
      authentication: manifest.authentication,
      scopes: manifest.scopes,
      credentialRef: source.credentialRef,
    }) !== true) {
      throw new RightsError('forbidden', 'Connector access could not be verified')
    }
    return { source: publicSource(source), manifest, grantRevision: grant.revision }
  }

  return {
    authorize,
    resolveInTransaction,

    register(scope, registration) {
      if (!registration || typeof registration !== 'object' ||
          Object.keys(registration).some(key => !['id', 'channel', 'manifest', 'policyUrl', 'credentialRef'].includes(key))) {
        throw new RightsError('invalid_input', 'Invalid source registration')
      }
      const { id, channel, manifest, policyUrl, credentialRef } = registration ?? {}
      requiredString(id, 'id')
      checkedContract('ConnectorManifest', manifest)
      if (!channels.has(channel)) throw new RightsError('invalid_input', 'Unknown source channel')
      if (credentialRef !== undefined) requiredString(credentialRef, 'credentialRef')
      if (policyUrl !== undefined) {
        try {
          new URL(policyUrl)
        } catch {
          throw new RightsError('invalid_input', 'Invalid policy URL')
        }
        requiredString(policyUrl, 'policyUrl')
      }
      return transaction(db, () => {
        const { workspaceId } = authorize(scope, 'manage', false)
        if (selectSource.get(workspaceId, id)) throw new RightsError('conflict', 'Source already exists')
        const source = {
          id,
          revision: 1,
          status: 'pending',
          provider: manifest.provider,
          channel,
          capabilities: [...new Set(manifest.supportedActions)],
          ...(policyUrl === undefined ? {} : { policyUrl }),
          ...(credentialRef === undefined ? {} : { credentialRef }),
        }
        return saveSource(workspaceId, source, manifest)
      })
    },

    setStatus(scope, id, status, expectedRevision) {
      return transaction(db, () => {
        const { workspaceId } = authorize(scope, 'manage', false)
        const { source, manifest } = readSource(workspaceId, id)
        checkRevision(source.revision, expectedRevision)
        if (!transitions[source.status].includes(status)) {
          throw new RightsError('conflict', 'Invalid source lifecycle transition')
        }
        return saveSource(workspaceId, { ...source, status, revision: source.revision + 1 }, manifest)
      })
    },

    setProjectAccess(scope, sourceId, allowed, expectedRevision) {
      if (typeof allowed !== 'boolean') throw new RightsError('invalid_input', 'Expected an access flag')
      return transaction(db, () => {
        const { workspaceId, projectId } = authorize(scope, 'manage')
        const { source } = readSource(workspaceId, sourceId)
        if (allowed) rejectUnavailable(source)
        const current = selectGrant.get(workspaceId, projectId, sourceId)
        checkRevision(current?.revision ?? 0, expectedRevision)
        if ((current?.allowed === 1) === allowed) throw new RightsError('conflict', 'Project source access is unchanged')
        const revision = expectedRevision + 1
        insertGrant.run(workspaceId, projectId, sourceId, revision, Number(allowed))
        return { revision, allowed }
      })
    },

    authorizeAction(scope, sourceId, action, locator) {
      if (!actions.has(action)) throw new RightsError('invalid_input', 'Unknown connector action')
      return transaction(db, () => {
        const caller = authorize(scope, 'read')
        return resolveInTransaction(caller, sourceId, action, locator)
      }, false)
    },

    authorizeImport(scope, request) {
      const { origin } = checkedContract('asset_import_Input', request)
      const isUpload = Object.hasOwn(origin, 'upload')
      // Credential authorization receives just the source locator, never uploaded bytes.
      const locator = isUpload ? undefined : { externalId: origin.externalId, sourceRevision: origin.sourceRevision }
      return transaction(db, () => {
        const caller = authorize(scope, 'write')
        return resolveInTransaction(caller, origin.sourceId, 'fetch', locator, isUpload ? 'file' : 'external')
      }, false)
    },
  }
}
