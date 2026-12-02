import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { createProjectService } from '../src/projects/lifecycle.mjs'
import { createRightsService } from '../src/rights/decision.mjs'
import { createReferenceService } from '../src/references/store.mjs'

function fixture(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const projects = createProjectService(db)
  const owner = { ownerId: 'owner' }
  const workspace = projects.execute('workspace_create', { name: 'Work' }, owner)
  const scopes = ['One', 'Two'].map(name => {
    const project = projects.execute('project_create', { workspaceId: workspace.id, name }, owner)
    return { ...owner, workspaceId: workspace.id, projectId: project.id }
  })
  const rights = createRightsService(db, {
    authorizeScope(scope, mode) {
      if (!scope.projectId) return scope.ownerId === owner.ownerId && scope.workspaceId === workspace.id
      return Boolean(projects.assertProjectAccess(scope, { write: mode !== 'read' }))
    },
    authorizeConnector: () => true,
    authorizeUse: () => true,
    resolveEvidence: ({ evidence }) => ({
      actions: evidence.evidenceRef === 'broad' ? ['link', 'inspect'] : ['link'],
      basis: 'Verified test grant',
    }),
  })
  const manifest = {
    provider: 'fixture', supportedActions: ['inspect', 'fetch'], authentication: 'fixture',
    scopes: [], resourceTypes: [], rateLimits: { policy: 'unknown' }, supportedFormats: [],
    rightsCapabilities: ['link', 'inspect'],
  }
  for (const [id, channel] of [['source', 'api'], ['uploads', 'file']]) {
    rights.registry.register(scopes[0], { id, channel, manifest })
    rights.registry.setStatus(scopes[0], id, 'enabled', 1)
    for (const scope of scopes) rights.registry.setProjectAccess(scope, id, true, 0)
  }
  let sourceRevision = 'v1'
  function resolveTarget(scope, input) {
    if (!input.assetRef) return { target: { sourceId: 'source', externalId: 'canonical', sourceRevision } }
    const asset = {
      id: input.assetRef, revision: 1, status: 'ready', projectId: scope.projectId, kind: 'image',
      sourceId: 'uploads', mime: 'image/png', sizeBytes: 1, digest: 'same-digest',
      createdAt: '2026-11-20T00:00:00Z',
      decision: { evidence: [], checkedAt: '2026-11-20T00:00:00Z', verifiedBy: 'test',
        rights: { actions: ['link', 'inspect'], basis: 'Test', checkedAt: '2026-11-20T00:00:00Z' } },
    }
    return { asset, target: { sourceId: 'uploads', assetRef: input.assetRef, assetRevision: 1 } }
  }
  const refs = createReferenceService(db, { projects, rights, resolveTarget, assertAssetUse: () => true })
  const input = { sourceId: 'source', category: 'test', url: 'https://example.org/sample',
    rightsEvidence: { kind: 'license', evidenceRef: 'broad', declaredUses: ['link', 'inspect'], statement: 'Fixture' },
  }
  return { db, rights, refs, scopes, input, bump: () => { sourceRevision = 'v2' } }
}

test('stores a linked snapshot, replays exact writes, and keeps source revision history', t => {
  const { refs, scopes: [one, two], input, bump } = fixture(t)
  const store = (options = {}) => refs.execute('reference_store', input, one, options)
  const first = store({ idempotencyKey: 'original' })
  assert.deepEqual(first.rights, first.decision.rights)
  assert.deepEqual(store(), first)
  assert.throws(() => refs.execute('reference_inspect', { id: first.id, action: 'inspect' }, two), { code: 'not_found' })
  bump()
  const second = store({ idempotencyKey: 'new' })
  assert.equal(second.id, first.id)
  assert.equal(second.revision, 2)
  assert.deepEqual(refs.execute('reference_inspect', { id: first.id, revision: 1, action: 'inspect' }, one), first)
  assert.deepEqual(store({ idempotencyKey: 'original' }), first)
  assert.deepEqual(refs.execute('reference_inspect', { id: first.id, action: 'inspect' }, one), second)
})

test('failed binding insert rolls back the item, decision, and idempotency receipt together', t => {
  const { db, refs, scopes: [scope], input } = fixture(t)
  db.exec("CREATE TRIGGER abort_binding BEFORE INSERT ON e24_bindings BEGIN SELECT RAISE(ABORT,'binding failed'); END")
  assert.throws(() => refs.execute('reference_store', input, scope, { idempotencyKey: 'key' }), /binding failed/)
  for (const table of ['e24_items', 'e24_bindings', 'e24_receipts', 'e22_rights_decisions']) {
    assert.equal(db.prepare('SELECT count(*) AS n FROM ' + table).get().n, 0)
  }
  db.exec('DROP TRIGGER abort_binding')
  assert.equal(refs.execute('reference_store', input, scope, { idempotencyKey: 'key' }).revision, 1)
})

test('same asset digest does not combine project permissions; revoked receipts remain inaccessible', t => {
  const { refs, rights, scopes: [one, two], input } = fixture(t)
  const upload = { ...input, url: undefined, sourceId: 'uploads', assetRef: 'asset' }
  const first = refs.execute('reference_store', upload, one, { idempotencyKey: 'repeat' })
  const second = refs.execute('reference_store', {
    ...upload, rightsEvidence: { ...upload.rightsEvidence, evidenceRef: 'limited' },
  }, two)
  assert.deepEqual(second.rights.actions, ['link'])
  assert.throws(() => refs.execute('reference_inspect', { id: second.id, action: 'inspect' }, two), { code: 'forbidden' })
  const inspect = refs.execute('reference_inspect', { id: first.id, action: 'inspect' }, one)
  assert.equal(inspect.digest, 'same-digest')
  assert.throws(() => refs.execute('reference_inspect', { id: inspect.digest, action: 'inspect' }, one), { code: 'not_found' })
  rights.revokeDecision(one, { sourceId: 'uploads', assetRef: 'asset', assetRevision: 1 }, 1)
  assert.throws(() => refs.execute('reference_store', upload, one, { idempotencyKey: 'repeat' }), { code: 'revoked' })
  assert.throws(() => refs.execute('reference_inspect', { id: first.id, revision: 1, action: 'inspect' }, one), { code: 'revoked' })
  assert.throws(() => refs.execute('reference_store', { ...upload, category: 'different' }, one), { code: 'revoked' })
})

test('cleanup marks existing bindings removed idempotently and preserves other projects', t => {
  const { db, refs, scopes: [one, two], input } = fixture(t)
  const first = refs.execute('reference_store', input, one, { idempotencyKey: 'original' })
  const second = refs.execute('reference_store', input, two)
  db.exec('BEGIN IMMEDIATE')
  assert.equal(refs.markRemovedInTransaction(one), 1)
  assert.equal(refs.markRemovedInTransaction(one), 0)
  db.exec('COMMIT')
  assert.throws(() => refs.execute('reference_store', input, one, { idempotencyKey: 'original' }), { code: 'not_found' })
  assert.throws(() => refs.execute('reference_inspect', { id: first.id, action: 'inspect' }, one), { code: 'not_found' })
  assert.deepEqual(refs.execute('reference_inspect', { id: second.id, action: 'inspect' }, two), second)
})
