import {
  checkedContract,
  checkRevision,
  createSourceRegistry,
  requiredString,
  RightsError,
  transaction,
} from '../sources/registry.mjs'

const rightsActions = ['link', 'inspect', 'cache', 'sendToHost', 'redistribute']

function parseTarget(target) {
  const sourceId = requiredString(target?.sourceId, 'sourceId')
  const keys = Object.keys(target)
  const upload = Object.hasOwn(target, 'assetRef')
  if (upload) {
    const assetRef = requiredString(target.assetRef, 'assetRef')
    const { assetRevision } = target
    if (![3,5].includes(keys.length) || !Number.isSafeInteger(assetRevision) || assetRevision < 1) {
      throw new RightsError('invalid_input', 'Expected a fixed upload revision')
    }
    if (keys.length === 5) {
      const externalId = requiredString(target.externalId,'externalId')
      const sourceRevision = requiredString(target.sourceRevision,'sourceRevision')
      return {sourceId,locator:Object.freeze({externalId,sourceRevision}),channel:'external',
        key:JSON.stringify(['external-asset',externalId,sourceRevision,assetRef,assetRevision])}
    }
    const locator = Object.freeze({ assetRef, assetRevision })
    return { sourceId, locator, key: JSON.stringify(['file', assetRef, assetRevision]), channel: 'file' }
  }
  if (keys.length !== 3) throw new RightsError('invalid_input', 'Expected a fixed external revision')
  const externalId = requiredString(target.externalId, 'externalId')
  const sourceRevision = requiredString(target.sourceRevision, 'sourceRevision')
  const locator = Object.freeze({ externalId, sourceRevision })
  return { sourceId, locator, key: JSON.stringify(['external', externalId, sourceRevision]), channel: 'external' }
}

export function createRightsService(db, ports) {
  const {
    resolveEvidence,
    authorizeUse,
    now = () => new Date(),
    verifierId = 'reference-engine',
  } = ports
  if (typeof resolveEvidence !== 'function' || typeof authorizeUse !== 'function') {
    throw new TypeError('A trusted evidence resolver and per-use authorization port are required')
  }
  requiredString(verifierId, 'verifierId')
  const registry = createSourceRegistry(db, ports)

  const latest = db.prepare(`
    SELECT revision, source_revision, grant_revision, status, body FROM e22_rights_decisions
    WHERE workspace_id = ? AND project_id = ? AND source_id = ? AND target_key = ?
    ORDER BY revision DESC LIMIT 1
  `)
  const snapshot = db.prepare(`
    SELECT revision, status, body FROM e22_rights_decisions
    WHERE workspace_id = ? AND project_id = ? AND source_id = ? AND target_key = ? AND revision = ?
  `)
  const insert = db.prepare('INSERT INTO e22_rights_decisions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')

  function checkUpstream(scope,target) {
    if (!target.assetRef || !target.externalId) return
    const key=JSON.stringify(['external',target.externalId,target.sourceRevision])
    if(latest.get(scope.workspaceId,scope.projectId,target.sourceId,key)?.status==='revoked') {
      throw new RightsError('revoked','External asset source was revoked')
    }
  }

  function verifyEvidence(scope, source, manifest, locator, evidence, timestamp) {
    const proof = resolveEvidence({
      scope,
      source: Object.freeze(source),
      locator,
      evidence: Object.freeze({ ...evidence, declaredUses: Object.freeze([...evidence.declaredUses]) }),
    })
    if (!proof || typeof proof !== 'object' || Array.isArray(proof)) {
      throw new RightsError('forbidden', 'Evidence could not be verified for this subject')
    }
    const serverRights = checkedContract('Rights', {
      actions: proof.actions,
      basis: proof.basis,
      checkedAt: timestamp,
      ...(proof.expiresAt === undefined ? {} : { expiresAt: proof.expiresAt }),
      ...(proof.attribution === undefined ? {} : { attribution: proof.attribution }),
    })
    if (serverRights.expiresAt && Date.parse(serverRights.expiresAt) <= Date.parse(timestamp)) {
      throw new RightsError('forbidden', 'Evidence has expired')
    }
    const actions = rightsActions.filter(action => serverRights.actions.includes(action) &&
      manifest.rightsCapabilities.includes(action) && evidence.declaredUses.includes(action) &&
      authorizeUse({ scope, source, locator, action }) === true)
    return { rights: { ...serverRights, actions }, statement: proof.publicStatement }
  }

  const service = {
    registry,

    previewAssetGrantInTransaction(scope,target,evidence) {
      const {sourceId,locator,channel,key} = parseTarget(target)
      checkedContract('RightsEvidence',evidence)
      const caller = registry.authorize(scope,'write')
      checkUpstream(caller,target)
      const {source,manifest} = registry.resolveInTransaction(caller,sourceId,'fetch',locator,channel)
      if(latest.get(caller.workspaceId,caller.projectId,sourceId,key)?.status==='revoked') {
        throw new RightsError('revoked','Asset permission was revoked')
      }
      return verifyEvidence(caller,source,manifest,locator,evidence,now().toISOString()).rights
    },

    currentDecisionRevisionInTransaction(scope, target) {
      const { sourceId, key } = parseTarget(target)
      const caller = registry.authorize(scope, 'write')
      const current = latest.get(caller.workspaceId, caller.projectId, sourceId, key)
      if (current?.status === 'revoked') throw new RightsError('revoked', 'Decision requires explicit reauthorization')
      return current?.revision ?? 0
    },

    recordDecision(scope, target, evidence, expectedRevision) {
      return transaction(db, () => service.recordDecisionInTransaction(scope, target, evidence, expectedRevision))
    },

    recordDecisionInTransaction(scope, target, evidence, expectedRevision) {
      const { sourceId, locator, channel, key } = parseTarget(target)
      checkedContract('RightsEvidence', evidence)
      const caller = registry.authorize(scope, 'write')
      const operation = channel === 'file' ? 'fetch' : undefined
      const { source, manifest, grantRevision } = registry.resolveInTransaction(caller, sourceId, operation, locator, channel)
      const args = [caller.workspaceId, caller.projectId, sourceId, key]
      checkRevision(latest.get(...args)?.revision ?? 0, expectedRevision)
      const checkedAt = now().toISOString()
      const { rights, statement } = verifyEvidence(caller, source, manifest, locator, evidence, checkedAt)
      const sanitizedEvidence = {
        ...evidence,
        statement: statement ?? 'Verified evidence reference',
      }
      const decision = checkedContract('RightsDecision', {
        evidence: [sanitizedEvidence], verifiedBy: verifierId, checkedAt, rights,
      })
      const revision = expectedRevision + 1
      insert.run(...args, revision, source.revision, grantRevision, 'active', JSON.stringify(decision))
      return { revision, status: 'active', decision }
    },

    revokeDecision(scope, target, expectedRevision) {
      const { sourceId, key } = parseTarget(target)
      return transaction(db, () => {
        const caller = registry.authorize(scope, 'manage')
        const args = [caller.workspaceId, caller.projectId, sourceId, key]
        const current = latest.get(...args)
        if (!current) throw new RightsError('not_found', 'Decision is unavailable')
        checkRevision(current.revision, expectedRevision)
        if (current.status === 'revoked') throw new RightsError('conflict', 'Decision was already revoked')
        const previous = JSON.parse(current.body)
        const checkedAt = now().toISOString()
        const decision = checkedContract('RightsDecision', {
          ...previous,
          verifiedBy: verifierId,
          checkedAt,
          rights: { ...previous.rights, actions: [], basis: 'Revoked by project Owner', checkedAt },
        })
        const revision = expectedRevision + 1
        insert.run(...args, revision, current.source_revision, current.grant_revision, 'revoked', JSON.stringify(decision))
        return { revision, status: 'revoked', decision }
      })
    },

    assertUse(scope, target, action, revision) {
      return transaction(db, () => service.assertUseInTransaction(scope, target, action, revision), false)
    },

    assertUseInTransaction(scope, target, action, revision) {
      const { sourceId, locator, channel, key } = parseTarget(target)
      if (!rightsActions.includes(action)) throw new RightsError('forbidden', 'Unknown rights action')
      const caller = registry.authorize(scope, 'read')
      checkUpstream(caller,target)
      const operation = channel === 'file' ? 'fetch' : undefined
      const { source, manifest, grantRevision } = registry.resolveInTransaction(caller, sourceId, operation, locator, channel)
      const args = [caller.workspaceId, caller.projectId, sourceId, key]
      const current = latest.get(...args)
      if (!current) throw new RightsError('not_found', 'Decision is unavailable')
      if (current.status === 'revoked') throw new RightsError('revoked', 'Decision was revoked')
      if (revision !== undefined && current.revision !== revision) {
        throw new RightsError('stale_resource', 'Decision revision is no longer current')
      }
      if (source.revision !== current.source_revision || grantRevision !== current.grant_revision) {
        throw new RightsError('stale_resource', 'Source permission changed')
      }
      const decision = JSON.parse(current.body)
      const time = now()
      if (!decision.rights.actions.includes(action) ||
          (decision.rights.expiresAt && Date.parse(decision.rights.expiresAt) <= time.getTime())) {
        throw new RightsError('forbidden', 'Stored decision does not allow this use')
      }
      const live = verifyEvidence(caller, source, manifest, locator, decision.evidence[0], time.toISOString())
      if (!live.rights.actions.includes(action)) throw new RightsError('forbidden', 'Current decision does not allow this use')
      return {
        revision: current.revision,
        authorizationRevision: `${source.revision}:${grantRevision}:${current.revision}`,
      }
    },

    getDecisionForAudit(scope, target, revision) {
      const { sourceId, key } = parseTarget(target)
      if (!Number.isSafeInteger(revision) || revision < 1) {
        throw new RightsError('invalid_input', 'Invalid audit revision')
      }
      return transaction(db, () => {
        const caller = registry.authorize(scope, 'manage')
        const saved = snapshot.get(caller.workspaceId, caller.projectId, sourceId, key, revision)
        if (!saved) throw new RightsError('not_found', 'Decision is unavailable')
        return { revision: saved.revision, status: saved.status, decision: JSON.parse(saved.body) }
      }, false)
    },
  }
  return service
}
