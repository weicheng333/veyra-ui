import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { validateContract } from '../src/contracts.mjs'
import { createRightsService } from '../src/rights/decision.mjs'

const scope = { ownerId: 'owner-1', workspaceId: 'workspace-1', projectId: 'project-1' }
const otherProject = { ...scope, projectId: 'project-2' }
const otherOwner = { ...scope, ownerId: 'owner-2' }
const target = { sourceId: 'external-1', externalId: 'design', sourceRevision: 'commit-1' }
const fileTarget = { sourceId: 'upload-1', assetRef: 'private-asset', assetRevision: 1 }
const rightsEvidence = { kind: 'license', evidenceRef: 'verified-1', declaredUses: ['link', 'cache', 'sendToHost'], statement: 'Private original material' }
const manifest = {
  provider: 'test-external',
  supportedActions: ['search', 'inspect', 'fetch'],
  authentication: 'credential-required',
  scopes: ['design:read'],
  resourceTypes: ['design'],
  rateLimits: { policy: 'unknown' },
  supportedFormats: ['image/png'],
  rightsCapabilities: ['link', 'inspect', 'cache', 'sendToHost'],
}
const verifiedGrant = { actions: ['link'], basis: 'File linked under provider policy', expiresAt: '2026-12-01T00:00:00Z' }

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'veyra-e22-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const database = join(dir, 'rights.sqlite')
  const opened = []
  t.after(() => opened.forEach(db => db.close()))
  let time = '2026-11-20T00:00:00Z'
  let credentialsActive = true
  let scopeActive = true
  let permittedUses = ['link', 'inspect', 'cache', 'sendToHost']
  let proof = verifiedGrant
  const connectorChecks = []

  function open() {
    const db = new DatabaseSync(database)
    opened.push(db)
    return createRightsService(db, {
      now: () => new Date(time),
      authorizeScope: value => scopeActive && value.ownerId === scope.ownerId &&
        value.workspaceId === scope.workspaceId &&
        (value.projectId === undefined || [scope.projectId, otherProject.projectId].includes(value.projectId)),
      authorizeConnector: ({ scope: caller, source, locator, action, credentialRef, authentication, scopes }) => {
        connectorChecks.push({ action, locator, projectId: caller.projectId })
        if (source.channel === 'file') return locator === undefined || locator.assetRef === fileTarget.assetRef
        return credentialsActive && credentialRef === 'vault:owner-1/external' &&
          authentication === 'credential-required' && scopes[0] === 'design:read' &&
          (!locator || locator.externalId === target.externalId)
      },
      resolveEvidence: ({ scope: caller, locator, source, evidence }) => {
        if (caller.projectId !== scope.projectId || evidence.evidenceRef !== 'verified-1') return undefined
        if (source.id === target.sourceId && locator.sourceRevision === target.sourceRevision) return proof
        if (source.id === fileTarget.sourceId && locator.assetRef === fileTarget.assetRef &&
            locator.assetRevision === fileTarget.assetRevision) return proof
        return undefined
      },
      authorizeUse: ({ action }) => permittedUses.includes(action),
    })
  }

  const service = open()
  return {
    service, open, connectorChecks,
    setTime: value => { time = value },
    setCredential: value => { credentialsActive = value },
    setScope: value => { scopeActive = value },
    setPermittedUses: value => { permittedUses = value },
    setProof: value => { proof = value },
  }
}

function register(registry, { id = target.sourceId, channel = 'api', connector = manifest } = {}) {
  const registration = { id, channel, manifest: connector, credentialRef: 'vault:owner-1/external' }
  assert.deepEqual(registry.register(scope, registration), {
    id, channel, provider: connector.provider, capabilities: connector.supportedActions, status: 'pending', revision: 1,
  })
  return registry.setStatus(scope, id, 'enabled', 1)
}

test('registers scoped connector manifests and separates search, inspect and fetch capabilities', t => {
  const { service: { registry }, connectorChecks } = setup(t)
  assert.throws(() => registry.register(scope, { id: 'bad', channel: 'api', manifest: { ...manifest, supportedActions: ['download'] } }), { code: 'invalid_input' })
  assert.throws(() => registry.register(otherOwner, { id: target.sourceId, channel: 'api', manifest }), { code: 'not_found' })
  const limited = { ...manifest, supportedActions: ['search', 'inspect'] }
  const source = register(registry, { connector: limited })
  assert.equal(source.status, 'enabled')
  assert.equal(source.revision, 2)
  assert.throws(() => registry.authorizeAction(scope, target.sourceId, 'search'), { code: 'not_found' })
  assert.deepEqual(registry.setProjectAccess(scope, target.sourceId, true, 0), { revision: 1, allowed: true })
  assert.equal(registry.authorizeAction(scope, target.sourceId, 'search').source.id, source.id)
  assert.deepEqual(registry.authorizeAction(scope, target.sourceId, 'inspect').manifest, limited)
  assert.equal(Object.hasOwn(registry.authorizeAction(scope, target.sourceId, 'inspect').source, 'credentialRef'), false)
  assert.throws(() => registry.authorizeAction(scope, target.sourceId, 'fetch'), { code: 'forbidden' })
  assert.throws(() => registry.authorizeAction(otherProject, target.sourceId, 'search'), { code: 'not_found' })
  assert.throws(() => registry.setStatus(scope, target.sourceId, 'suspended', 1), { code: 'conflict' })
  assert.equal(registry.setStatus(scope, target.sourceId, 'suspended', 2).revision, 3)
  assert.throws(() => registry.authorizeAction(scope, target.sourceId, 'search'), { code: 'forbidden' })
  assert.deepEqual(connectorChecks.map(check => check.action), ['search', 'inspect', 'inspect'])
})

test('resolves upload and external import through the same source ID and checks live credentials', t => {
  const { service: { registry }, setCredential, connectorChecks } = setup(t)
  register(registry)
  register(registry, {
    id: fileTarget.sourceId,
    channel: 'file',
    connector: { ...manifest, provider: 'builtin-upload', authentication: 'local', scopes: [], supportedActions: ['fetch'] },
  })
  registry.setProjectAccess(scope, target.sourceId, true, 0)
  registry.setProjectAccess(scope, fileTarget.sourceId, true, 0)
  const external = { origin: { sourceId: target.sourceId, externalId: target.externalId, sourceRevision: target.sourceRevision }, rightsEvidence }
  const upload = { origin: { sourceId: fileTarget.sourceId, upload: 'YQ==', declaredMime: 'image/png' }, rightsEvidence }
  assert.equal(registry.authorizeImport(scope, external).source.id, target.sourceId)
  assert.equal(registry.authorizeImport(scope, upload).source.id, fileTarget.sourceId)
  assert.deepEqual(connectorChecks[0], { action: 'fetch', locator: { externalId: 'design', sourceRevision: 'commit-1' }, projectId: scope.projectId })
  assert.deepEqual(connectorChecks[1], { action: 'fetch', locator: undefined, projectId: scope.projectId })
  assert.throws(() => registry.authorizeImport(scope, { ...upload, origin: { ...upload.origin, sourceId: target.sourceId } }), { code: 'forbidden' })
  assert.throws(() => registry.authorizeImport(scope, { ...external, origin: { ...external.origin, sourceId: fileTarget.sourceId } }), { code: 'forbidden' })
  assert.throws(() => registry.authorizeImport(scope, { ...external, origin: { ...external.origin, externalId: 'other' } }), { code: 'forbidden' })
  setCredential(false)
  assert.throws(() => registry.authorizeImport(scope, external), { code: 'forbidden' })
  assert.equal(registry.authorizeImport(scope, upload).source.id, fileTarget.sourceId)
})

test('builds a schema-valid server decision from verified evidence and never widens a link-only grant', t => {
  const { service, setCredential } = setup(t)
  register(service.registry)
  service.registry.setProjectAccess(scope, target.sourceId, true, 0)
  const asserted = service.recordDecision(scope, target, rightsEvidence, 0)
  assert.deepEqual(asserted, {
    status: 'active', revision: 1, decision: {
      verifiedBy: 'reference-engine',
      checkedAt: '2026-11-20T00:00:00.000Z',
      evidence: [{ ...rightsEvidence, statement: 'Verified evidence reference' }],
      rights: { ...verifiedGrant, checkedAt: '2026-11-20T00:00:00.000Z' },
    },
  })
  validateContract('RightsDecision', asserted.decision)
  assert.deepEqual(service.assertUse(scope, target, 'link', 1), { revision: 1, authorizationRevision: '2:1:1' })
  for (const use of ['cache', 'sendToHost', 'redistribute', 'unknown']) {
    assert.throws(() => service.assertUse(scope, target, use, 1), { code: 'forbidden' })
  }
  assert.throws(() => service.recordDecision(scope, target, { ...rightsEvidence, verifiedBy: 'forged' }, 1), { code: 'invalid_input' })
  assert.throws(() => service.recordDecision(scope, target, { ...rightsEvidence, evidenceRef: 'invented' }, 1), { code: 'forbidden' })
  assert.throws(() => service.recordDecision(scope, { ...target, sourceRevision: 'other' }, rightsEvidence, 0), { code: 'forbidden' })
  assert.throws(() => service.recordDecision(scope, target, rightsEvidence, 0), { code: 'conflict' })
  assert.throws(() => service.getDecisionForAudit(scope, target, 2), { code: 'not_found' })
  setCredential(false)
  assert.throws(() => service.assertUse(scope, target, 'link', 1), { code: 'forbidden' })
})

test('intersects rights with project purpose and provider changes, and rejects expired evidence', t => {
  const { service, setTime, setPermittedUses, setProof, setScope } = setup(t)
  register(service.registry)
  service.registry.setProjectAccess(scope, target.sourceId, true, 0)
  setPermittedUses(['link', 'cache', 'redistribute'])
  setProof({ ...verifiedGrant, actions: ['link', 'inspect', 'cache', 'redistribute'] })
  const evidence = { ...rightsEvidence, declaredUses: ['link', 'inspect', 'cache', 'redistribute'] }
  assert.deepEqual(service.recordDecision(scope, target, evidence, 0).decision.rights.actions, ['link', 'cache'])
  service.assertUse(scope, target, 'cache', 1)
  setPermittedUses(['link'])
  assert.throws(() => service.assertUse(scope, target, 'cache', 1), { code: 'forbidden' })
  setProof(undefined)
  assert.throws(() => service.assertUse(scope, target, 'link', 1), { code: 'forbidden' })
  setProof(verifiedGrant)
  setTime('2026-12-01T00:00:00Z')
  assert.throws(() => service.assertUse(scope, target, 'link', 1), { code: 'forbidden' })
  assert.throws(() => service.recordDecision(scope, target, rightsEvidence, 1), { code: 'forbidden' })
  setScope(false)
  assert.throws(() => service.assertUse(scope, target, 'link'), { code: 'not_found' })
})

test('a search-only source can issue link rights within its manifest limits', t => {
  const { service, connectorChecks } = setup(t)
  const connector = { ...manifest, supportedActions: ['search'], rightsCapabilities: ['link'] }
  register(service.registry, { connector })
  service.registry.setProjectAccess(scope, target.sourceId, true, 0)
  service.recordDecision(scope, target, rightsEvidence, 0)
  service.assertUse(scope, target, 'link', 1)
  assert.throws(() => service.registry.authorizeAction(scope, target.sourceId, 'inspect'), { code: 'forbidden' })
  assert.deepEqual(connectorChecks.map(check => check.action), ['search', 'search'])
})

test('persists tombstones, never restores old rights after reapproval, and isolates audit/history', t => {
  const { service, open } = setup(t)
  register(service.registry)
  service.registry.setProjectAccess(scope, target.sourceId, true, 0)
  service.registry.setProjectAccess(otherProject, target.sourceId, true, 0)
  service.recordDecision(scope, target, rightsEvidence, 0)
  assert.throws(() => service.assertUse(otherProject, target, 'link', 1), { code: 'not_found' })
  assert.throws(() => service.getDecisionForAudit(otherOwner, target, 1), { code: 'not_found' })
  assert.throws(() => service.revokeDecision(scope, target, 0), { code: 'conflict' })
  const revoked = service.revokeDecision(scope, target, 1)
  assert.equal(revoked.status, 'revoked')
  assert.deepEqual(revoked.decision.rights.actions, [])
  const reopened = open()
  assert.throws(() => reopened.assertUse(scope, target, 'link', 1), { code: 'revoked' })
  assert.equal(reopened.getDecisionForAudit(scope, target, 1).status, 'active')
  reopened.recordDecision(scope, target, rightsEvidence, 2)
  assert.throws(() => reopened.assertUse(scope, target, 'link', 1), { code: 'stale_resource' })
  assert.deepEqual(reopened.assertUse(scope, target, 'link', 3), { revision: 3, authorizationRevision: '2:1:3' })
  reopened.registry.setProjectAccess(scope, target.sourceId, false, 1)
  assert.throws(() => reopened.assertUse(scope, target, 'link'), { code: 'revoked' })
  reopened.registry.setProjectAccess(scope, target.sourceId, true, 2)
  assert.throws(() => reopened.assertUse(scope, target, 'link'), { code: 'stale_resource' })
  assert.equal(reopened.registry.setStatus(scope, target.sourceId, 'revoked', 2).revision, 3)
  assert.throws(() => reopened.assertUse(scope, target, 'link'), { code: 'revoked' })
  assert.throws(() => reopened.registry.setStatus(scope, target.sourceId, 'enabled', 3), { code: 'conflict' })
})

test('file decision is bound to the exact asset ref and revision in the issuing project', t => {
  const { service } = setup(t)
  register(service.registry, {
    id: fileTarget.sourceId,
    channel: 'file',
    connector: { ...manifest, provider: 'builtin-upload', authentication: 'local', scopes: [], supportedActions: ['fetch'] },
  })
  service.registry.setProjectAccess(scope, fileTarget.sourceId, true, 0)
  service.recordDecision(scope, fileTarget, rightsEvidence, 0)
  assert.equal(service.assertUse(scope, fileTarget, 'link', 1).revision, 1)
  assert.throws(() => service.assertUse(scope, { ...fileTarget, assetRevision: 2 }, 'link'), { code: 'not_found' })
  assert.throws(() => service.assertUse(scope, { ...fileTarget, assetRevision: 0 }, 'link'), { code: 'invalid_input' })
  assert.throws(() => service.assertUse(scope, { ...fileTarget, sourceId: target.sourceId }, 'link'), { code: 'not_found' })
})
