import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createProjectService } from '../src/projects/lifecycle.mjs'

const owner = { ownerId: 'owner-one' }

function createScope(service) {
  const workspace = service.execute('workspace_create', { name: 'Design' }, owner)
  const project = service.execute('project_create', { workspaceId: workspace.id, name: 'Settings' }, owner)
  return { ...owner, workspaceId: workspace.id, projectId: project.id }
}

function fixture({ id = 'product-one', revision = 1, featureId = 'feature-one', pageId = 'page-one' } = {}) {
  return {
    product: { id, revision, status: 'reviewed', brief: 'Workspace settings', domain: 'productivity', platforms: ['web'], roles: ['owner'], goals: ['Manage members'] },
    features: [
      { id: featureId, revision, status: 'accepted', productId: id, name: 'Members', userTask: 'See team members', acceptance: ['All members are listed'] },
    ],
    pages: [
      { id: pageId, revision, status: 'reviewed', productId: id, featureIds: [featureId], role: 'list', platform: 'web', tasks: ['See members'] },
    ],
  }
}

function save(service, scope, snapshot, options) {
  return service.execute('definitions_save', { snapshot, expectedRevision: snapshot.product.revision - 1 }, scope, options)
}

function get(service, scope, productId = 'product-one', revision) {
  return service.execute('definitions_get', { productId, ...(revision === undefined ? {} : { revision }) }, scope)
}

function withMemory(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const service = createProjectService(db)
  return { db, service, scope: createScope(service) }
}

test('E21 saves whole snapshots, records a stable idempotent receipt, and reads older revisions after replacement', t => {
  const { service, scope } = withMemory(t)
  const first = fixture()
  const options = { productId: first.product.id, idempotencyKey: 'initial-save' }
  assert.deepEqual(save(service, scope, first, options), first)
  assert.deepEqual(get(service, scope), first)

  const second = fixture({ revision: 2, pageId: 'replacement' })
  assert.deepEqual(save(service, scope, second), second)
  assert.deepEqual(get(service, scope), second)
  assert.deepEqual(get(service, scope, first.product.id, 1), first)
  const reordered = { pages: first.pages, features: first.features, product: first.product }
  assert.deepEqual(save(service, scope, reordered, options), first)
  const changed = { ...first, product: { ...first.product, brief: 'Different brief' } }
  assert.throws(() => save(service, scope, changed, options), { code: 'conflict' })
  assert.throws(() => save(service, scope, first), { code: 'conflict' })
  assert.throws(() => get(service, scope, first.product.id, 3), { code: 'not_found' })
})

test('E21 rejects dangling references, invalid paths, cycles, duplicates, revision and platform mismatches', t => {
  const { service, scope } = withMemory(t)
  const variants = [
    snapshot => snapshot.features.push({ ...snapshot.features[0] }),
    snapshot => snapshot.pages.push({ ...snapshot.pages[0] }),
    snapshot => { snapshot.features[0].productId = 'other-product' },
    snapshot => { snapshot.pages[0].productId = 'other-product' },
    snapshot => { snapshot.pages[0].revision = 2 },
    snapshot => { snapshot.pages[0].featureIds = ['missing-feature'] },
    snapshot => { snapshot.pages[0].parentPageId = 'missing-page' },
    snapshot => { snapshot.pages[0].platform = 'mobile' },
    snapshot => { snapshot.pages[0].parentPageId = snapshot.pages[0].id },
    snapshot => {
      snapshot.pages[0].parentPageId = 'child'
      snapshot.pages.push({ ...snapshot.pages[0], id: 'child', parentPageId: 'page-one' })
    },
  ]
  for (const alter of variants) {
    const snapshot = fixture()
    alter(snapshot)
    assert.throws(() => save(service, scope, snapshot), { code: 'invalid_input' })
    assert.throws(() => get(service, scope), { code: 'not_found' })
  }
  const snapshot = fixture()
  assert.throws(() => save(service, scope, snapshot, { productId: 'another-product' }), { code: 'invalid_input' })
  assert.throws(() => service.execute('definitions_save', { snapshot, expectedRevision: 1 }, scope), { code: 'invalid_input' })
  assert.deepEqual(save(service, scope, snapshot), snapshot)
})

test('E21 reserves historical child IDs per project and rolls back partial ID reservations', t => {
  const { db, service, scope } = withMemory(t)
  save(service, scope, fixture())
  const replaced = fixture({ revision: 2, featureId: 'new-feature', pageId: 'new-page' })
  save(service, scope, replaced)
  const other = fixture({ id: 'other-product', featureId: 'other-feature' })
  // other-feature is inserted before the save reaches the conflicting historical page-one ID.
  assert.throws(() => save(service, scope, other), { code: 'invalid_input' })
  assert.equal(db.prepare("SELECT count(*) AS n FROM e21_definition_ids WHERE id = 'other-feature'").get().n, 0)
  assert.throws(() => get(service, scope, other.product.id), { code: 'not_found' })
  assert.throws(() => save(service, scope, fixture({ id: 'other-product', pageId: 'other-page' })), { code: 'invalid_input' })
  assert.deepEqual(get(service, scope), replaced)
})

test('E21 enforces selected project isolation, read-only archive, and deleted history denial', t => {
  const { db, service, scope } = withMemory(t)
  const snapshot = fixture()
  save(service, scope, snapshot)
  const sibling = service.execute('project_create', { workspaceId: scope.workspaceId, name: 'Sibling' }, owner)
  const siblingScope = { ...scope, projectId: sibling.id }
  assert.throws(() => get(service, siblingScope, snapshot.product.id), { code: 'not_found' })
  assert.throws(() => get(service, { ...scope, ownerId: 'unrelated' }, snapshot.product.id), { code: 'not_found' })
  assert.throws(() => get(service, owner, snapshot.product.id), { code: 'not_found' })
  assert.deepEqual(save(service, siblingScope, snapshot), snapshot)
  service.execute('workspace_archive', { id: scope.workspaceId, expectedRevision: 1 }, owner)
  assert.deepEqual(get(service, scope), snapshot)
  assert.throws(() => save(service, scope, fixture({ revision: 2 })), { code: 'conflict' })
  service.execute('workspace_restore', { id: scope.workspaceId, expectedRevision: 2 }, owner)
  service.execute('project_archive', { workspaceId: scope.workspaceId, id: scope.projectId, expectedRevision: 1 }, owner)
  assert.deepEqual(get(service, scope), snapshot)
  assert.throws(() => save(service, scope, fixture({ revision: 2 })), { code: 'conflict' })
  assert.equal(save(service, siblingScope, fixture({ revision: 2 })).product.revision, 2)

  const deleteService = createProjectService(db, { consumeConfirmation: () => true })
  deleteService.execute('project_delete', {
    workspaceId: scope.workspaceId, id: scope.projectId, expectedRevision: 2, confirmation: 'fixture',
  }, owner)
  assert.throws(() => get(deleteService, scope, snapshot.product.id, 1), { code: 'not_found' })
  assert.equal(get(deleteService, siblingScope, snapshot.product.id, 1).product.revision, 1)
})

test('E21 interrupted definition insert leaves no new revision or reserved ID after reopening', { timeout: 12000 }, async t => {
  const directory = mkdtempSync(join(tmpdir(), 'veyrui-e21-definitions-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const filename = join(directory, 'projects.sqlite')
  const db = new DatabaseSync(filename)
  const service = createProjectService(db)
  const scope = createScope(service)
  const snapshot = fixture()
  save(service, scope, snapshot)
  db.close()

  const worker = fileURLToPath(new URL('./fixtures/e21-project-worker.mjs', import.meta.url))
  const next = fixture({ revision: 2, featureId: 'next-feature', pageId: 'next-page' })
  const options = { idempotencyKey: 'interrupted-save' }
  const payload = { operation: 'definitions_save', input: { snapshot: next, expectedRevision: 1 }, context: scope, options }
  const child = spawn(process.execPath, [worker, filename, 'interrupt-definitions', JSON.stringify(payload)])
  t.after(() => child.kill('SIGKILL'))
  const closed = once(child, 'close')
  const marker = once(child.stdout, 'data').then(([data]) => data.toString())
  assert.equal(await Promise.race([marker, closed]), 'inserted before commit\n')
  child.kill('SIGKILL')
  assert.deepEqual(await closed, [null, 'SIGKILL'])

  const recoveredDb = new DatabaseSync(filename)
  t.after(() => recoveredDb.close())
  const recovered = createProjectService(recoveredDb)
  assert.deepEqual(get(recovered, scope), snapshot)
  assert.throws(() => get(recovered, scope, next.product.id, 2), { code: 'not_found' })
  assert.equal(recoveredDb.prepare("SELECT count(*) AS n FROM e21_definition_ids WHERE id = 'next-feature'").get().n, 0)
  assert.equal(recoveredDb.prepare("SELECT count(*) AS n FROM e21_operation_receipts WHERE idempotency_key = 'interrupted-save'").get().n, 0)
  assert.deepEqual(save(recovered, scope, next, options), next)
})
