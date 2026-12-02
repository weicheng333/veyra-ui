import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { execPath } from 'node:process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { validateContract } from '../src/contracts.mjs'
import { createProjectService } from '../src/projects/lifecycle.mjs'

const owner = { ownerId: 'owner-one', requestId: 'request-21' }
const otherOwner = { ownerId: 'owner-two' }

function createScope(service) {
  const w = service.execute('workspace_create', { name: 'Design' }, owner)
  const p = service.execute('project_create', { workspaceId: w.id, name: 'Settings' }, owner)
  return { w, p, scope: { ...owner, workspaceId: w.id, projectId: p.id } }
}

function withMemory(t, options) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  return { db, service: createProjectService(db, options) }
}

test('E21 creates trusted owner records and lists only visible workspaces and projects', t => {
  const { service } = withMemory(t)
  const { w, p } = createScope(service)
  const other = service.execute('workspace_create', { name: 'Other' }, otherOwner)
  const extra = service.execute('project_create', { workspaceId: w.id, name: 'Another' }, owner)
  assert.deepEqual(service.execute('project_list', { workspaceId: w.id }, owner), {
    items: [p, extra].sort((a, b) => a.id.localeCompare(b.id)),
  })
  assert.deepEqual(service.execute('workspace_list', {}, owner), { items: [w] })
  assert.deepEqual(service.execute('workspace_list', {}, otherOwner), { items: [other] })
  assert.deepEqual(service.execute('project_list', { workspaceId: other.id, status: 'active' }, otherOwner), { items: [] })
  assert.throws(() => service.execute('project_list', { workspaceId: w.id }, otherOwner), { code: 'not_found' })
  assert.throws(() => service.execute('project_get', { workspaceId: other.id, id: p.id }, otherOwner), { code: 'not_found' })
  assert.throws(() => service.execute('workspace_get', { id: w.id }), { code: 'unauthenticated' })
  assert.throws(() => service.execute('project_create', { workspaceId: w.id, name: 'Injected', ownerId: 'other' }, owner), err => {
    assert.deepEqual(validateContract('Error', err.toJSON()), {
      code: 'invalid_input', message: 'Request does not match the operation contract', retryable: false, requestId: owner.requestId,
    })
    return true
  })
})

test('E21 archive makes the subtree read-only and restore keeps archived child state', t => {
  const { service } = withMemory(t)
  const { w, p, scope } = createScope(service)
  const archivedProject = service.execute('project_archive', { workspaceId: w.id, id: p.id, expectedRevision: 1 }, owner)
  const second = service.execute('project_create', { workspaceId: w.id, name: 'Kept active' }, owner)
  const archiveRequest = { id: w.id, expectedRevision: 1 }
  assert.equal(service.execute('workspace_archive', archiveRequest, owner).status, 'archived')
  assert.throws(() => service.execute('workspace_restore', archiveRequest, owner), { code: 'conflict' })
  assert.deepEqual(service.execute('project_list', { workspaceId: w.id, status: 'active' }, owner), { items: [second] })
  assert.deepEqual(service.execute('project_list', { workspaceId: w.id, status: 'archived' }, owner), { items: [archivedProject] })
  assert.deepEqual(service.execute('project_get', { workspaceId: w.id, id: p.id }, owner), archivedProject)
  assert.throws(() => service.assertProjectAccess({ ...scope, projectId: second.id }, { write: true }), { code: 'conflict' })
  assert.throws(() => service.execute('project_create', { workspaceId: w.id, name: 'Blocked' }, owner), { code: 'conflict' })
  assert.throws(() => service.execute('project_archive', { workspaceId: w.id, id: second.id, expectedRevision: 1 }, owner), { code: 'conflict' })
  assert.equal(service.execute('workspace_restore', { ...archiveRequest, expectedRevision: 2 }, owner).revision, 3)
  assert.deepEqual(service.execute('project_get', { workspaceId: w.id, id: p.id }, owner), archivedProject)
  assert.equal(service.assertProjectAccess({ ...scope, projectId: second.id }, { write: true }).status, 'active')
  assert.throws(() => service.assertProjectAccess(scope, { write: true }), { code: 'conflict' })
})

test('E21 deletion is fail-closed with no trusted confirmation port', t => {
  const { service } = withMemory(t)
  const { w, p } = createScope(service)
  const pInput = { workspaceId: w.id, id: p.id, expectedRevision: 1, confirmation: 'untrusted' }
  assert.throws(() => service.execute('project_delete', pInput, owner), { code: 'conflict' })
  service.execute('project_archive', { workspaceId: w.id, id: p.id, expectedRevision: 1 }, owner)
  assert.throws(() => service.execute('project_delete', { ...pInput, expectedRevision: 2 }, owner), { code: 'owner_confirmation_required' })
  service.execute('workspace_archive', { id: w.id, expectedRevision: 1 }, owner)
  const wInput = { id: w.id, expectedRevision: 2, confirmation: 'untrusted' }
  assert.throws(() => service.execute('workspace_delete', wInput, owner), { code: 'owner_confirmation_required' })
  assert.equal(service.execute('workspace_get', { id: w.id }, owner).status, 'archived')
  assert.deepEqual(service.listCleanupIntents(), [])
})

test('E21 tombstones and cleanup intents commit atomically; original deletion receipt replays after reopening', t => {
  const directory = mkdtempSync(join(tmpdir(), 'veyrui-e21-lifecycle-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const filename = join(directory, 'projects.sqlite')
  const db = new DatabaseSync(filename)
  let closed = false
  t.after(() => { if (!closed) db.close() })
  const seen = []
  const consumeConfirmation = (connection, binding) => {
    assert.equal(connection, db)
    seen.push(binding)
    return binding.confirmation === 'fixture-allow'
  }
  const service = createProjectService(db, { consumeConfirmation })
  const { w, p, scope } = createScope(service)
  service.execute('project_archive', { workspaceId: w.id, id: p.id, expectedRevision: 1 }, owner)
  const pInput = { workspaceId: w.id, id: p.id, expectedRevision: 2, confirmation: 'fixture-allow' }
  const pOptions = { idempotencyKey: 'project-delete' }
  const projectTombstone = service.execute('project_delete', pInput, owner, pOptions)
  assert.equal(projectTombstone.status, 'deleted')
  assert.equal(projectTombstone.revision, 3)
  assert.throws(() => service.assertProjectAccess(scope), { code: 'not_found' })
  assert.deepEqual(service.execute('project_list', { workspaceId: w.id }, owner), { items: [] })
  const live = service.execute('project_create', { workspaceId: w.id, name: 'Live' }, owner)
  service.execute('workspace_archive', { id: w.id, expectedRevision: 1 }, owner)
  const input = { id: w.id, expectedRevision: 2, confirmation: 'fixture-allow' }
  const options = { idempotencyKey: 'workspace-delete' }
  const tombstone = service.execute('workspace_delete', input, owner, options)
  assert.equal(tombstone.status, 'deleted')
  assert.deepEqual(seen.map(({ action, ownerId, workspaceId, projectId, target, requestDigest }) => ({
    action, ownerId, workspaceId, projectId, target, digestLength: requestDigest.length,
  })), [
    { action: 'project_delete', ownerId: owner.ownerId, workspaceId: w.id, projectId: p.id, target: { id: p.id, revision: 2 }, digestLength: 64 },
    { action: 'workspace_delete', ownerId: owner.ownerId, workspaceId: w.id, projectId: undefined, target: { id: w.id, revision: 2 }, digestLength: 64 },
  ])
  assert.throws(() => service.assertProjectAccess({ ...scope, projectId: live.id }), { code: 'not_found' })
  assert.throws(() => service.execute('project_list', { workspaceId: w.id }, owner), { code: 'not_found' })
  assert.deepEqual(service.execute('workspace_list', {}, owner), { items: [] })
  assert.deepEqual(service.execute('workspace_get', { id: w.id }, owner), tombstone)
  assert.throws(() => service.execute('workspace_restore', { id: w.id, expectedRevision: 3 }, owner), { code: 'conflict' })
  const receipts = db.prepare('SELECT * FROM e21_operation_receipts').all()
  assert.ok(!JSON.stringify(receipts).includes('fixture-allow'))
  db.close()
  closed = true

  const restoredDb = new DatabaseSync(filename)
  t.after(() => restoredDb.close())
  const restoredService = createProjectService(restoredDb)
  assert.deepEqual(restoredService.execute('workspace_delete', input, owner, options), tombstone)
  assert.deepEqual(restoredService.execute('project_delete', pInput, owner, pOptions), projectTombstone)
  assert.throws(() => restoredService.execute('workspace_delete', input, otherOwner, options), { code: 'not_found' })
  assert.throws(() => restoredService.execute('workspace_delete', { ...input, confirmation: 'changed' }, owner, options), { code: 'conflict' })
  assert.ok(restoredService.listCleanupIntents().some(intent => !intent.projectId && intent.workspaceId === w.id && intent.targetRevision === 3))
  assert.ok(restoredService.listCleanupIntents().some(intent => intent.projectId === p.id && intent.targetRevision === 3))
  assert.equal(restoredService.listCleanupIntents().length, 2)
})

test('E21 rolls back confirmation consumption and tombstone on cleanup insert failure', t => {
  const { db, service } = withMemory(t, {
    consumeConfirmation(connection, { confirmation }) {
      return connection.prepare('DELETE FROM fake_confirmation WHERE handle = ?').run(confirmation).changes === 1
    },
  })
  const { w } = createScope(service)
  service.execute('workspace_archive', { id: w.id, expectedRevision: 1 }, owner)
  db.exec(`CREATE TABLE fake_confirmation (handle TEXT PRIMARY KEY);
    INSERT INTO fake_confirmation VALUES ('fixture-allow');
    CREATE TRIGGER reject_cleanup BEFORE INSERT ON e21_cleanup_intents
    BEGIN SELECT RAISE(ABORT, 'test write failure'); END;`)
  const input = { id: w.id, expectedRevision: 2, confirmation: 'fixture-allow' }
  const options = { idempotencyKey: 'rollback-delete' }
  assert.throws(() => service.execute('workspace_delete', input, owner, options), /test write failure/)
  assert.equal(service.execute('workspace_get', { id: w.id }, owner).status, 'archived')
  assert.equal(db.prepare('SELECT count(*) AS n FROM fake_confirmation').get().n, 1)
  assert.deepEqual(service.listCleanupIntents(), [])
  db.exec('DROP TRIGGER reject_cleanup')
  assert.equal(service.execute('workspace_delete', input, owner, options).revision, 3)
  assert.equal(db.prepare('SELECT count(*) AS n FROM fake_confirmation').get().n, 0)
})

test('E21 two independent processes compete on a Workspace revision', { timeout: 12000 }, async t => {
  const directory = mkdtempSync(join(tmpdir(), 'veyrui-e21-race-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const filename = join(directory, 'projects.sqlite')
  const db = new DatabaseSync(filename)
  const { w } = createScope(createProjectService(db))
  db.close()

  const worker = fileURLToPath(new URL('./fixtures/e21-project-worker.mjs', import.meta.url))
  const invoke = () => new Promise((resolve, reject) => {
    const payload = { operation: 'workspace_archive', input: { id: w.id, expectedRevision: 1 }, context: owner }
    const child = spawn(execPath, [worker, filename, 'run', JSON.stringify(payload)])
    t.after(() => child.kill())
    child.on('error', reject)
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', data => { stdout += data })
    child.stderr.on('data', data => { stderr += data })
    child.on('close', code => code === 0 ? resolve(JSON.parse(stdout)) : reject(new Error(stderr)))
  })
  const outcomes = await Promise.all([invoke(), invoke()])
  assert.deepEqual(outcomes.map(outcome => outcome.code ?? outcome.revision).sort(), [2, 'conflict'])
})
