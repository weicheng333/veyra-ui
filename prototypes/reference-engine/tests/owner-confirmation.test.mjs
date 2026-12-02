import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { createProjectService } from '../src/projects/lifecycle.mjs'
import { createOwnerConfirmation, deletionRequest } from '../src/owner/confirm.mjs'
import { createOwnerManager } from '../src/cli/manage.mjs'

function setup(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  let now = 100
  const confirmation = createOwnerConfirmation(db, { now: () => now, ttlMs: 5 })
  const projects = createProjectService(db, { consumeConfirmation: confirmation.consumeConfirmation })
  const scope = { ownerId: 'owner' }
  const workspace = projects.execute('workspace_create', { name: 'Work' }, scope)
  const project = projects.execute('project_create', { name: 'Design', workspaceId: workspace.id }, scope)
  const archive = projects.execute('project_archive', { id: project.id, workspaceId: workspace.id, expectedRevision: 1 }, scope)
  const input = { id: project.id, workspaceId: workspace.id, expectedRevision: archive.revision }
  const bind = deletionRequest('project_delete', input, scope.ownerId)
  const manager = provePresence => createOwnerManager(db, projects, confirmation, {
    resolveOwner: () => scope.ownerId,
    ...(provePresence ? { provePresence } : {}),
  })
  return { db, confirmation, projects, scope, input, bind, manager, advance: () => { now += 5 } }
}

test('privileged management displays revision and recovers exact idempotent receipt without a new prompt', async t => {
  const { db, scope, input, manager } = setup(t)
  const details = []
  const command = manager(info => { details.push(info); return true })
  const opts = { idempotencyKey: 'same-action' }
  const result = await command.execute('project_delete', input, scope, opts)
  assert.equal(result.revision, 3)
  assert.equal(result.status, 'deleted')
  assert.deepEqual(await manager(() => false).execute('project_delete', input, scope, opts), result)
  assert.deepEqual(details.map(info => [info.name, info.id, info.revision]), [['Design', input.id, 2]])
  const row = db.prepare('SELECT token_hash, consumed_at FROM e25_owner_confirmations').get()
  assert.match(row.token_hash, /^[a-f0-9]{64}$/)
  assert.equal(row.consumed_at, 100)
  await assert.rejects(command.execute('project_delete', { ...input, expectedRevision: 1 }, scope, opts), { code: 'conflict' })
  await assert.rejects(command.execute('project_delete', input, { ownerId: 'outside' }, opts), { code: 'unauthenticated' })
})

test('never issues tokens for cancellation, stale revision, supplied token or unattended CLI', async t => {
  const { db, scope, input, manager } = setup(t)
  await assert.rejects(manager().execute('project_delete', input, scope), { code: 'owner_confirmation_required' })
  await assert.rejects(manager(() => false).execute('project_delete', input, scope), { code: 'owner_confirmation_required' })
  await assert.rejects(manager(() => true).execute('project_delete', { ...input, expectedRevision: 1 }, scope), { code: 'conflict' })
  await assert.rejects(manager(() => true).execute('project_delete', { ...input, confirmation: 'forged' }, scope), { code: 'invalid_input' })
  assert.equal(db.prepare('SELECT count(*) AS n FROM e25_owner_confirmations').get().n, 0)
})

test('expired and mismatched tokens fail inside the business transaction', t => {
  const { db, confirmation, projects, bind, scope, input, advance } = setup(t)
  confirmation.withConfirmation(bind, input, 'expire', request => {
    assert.equal(confirmation.consumeConfirmation(db, { ...bind, projectId: 'other', confirmation: request.confirmation }), false)
    assert.equal(confirmation.consumeConfirmation(db, { ...bind, target: { ...bind.target, revision: 4 }, confirmation: request.confirmation }), false)
    advance()
    assert.throws(() => projects.execute('project_delete', request, scope, { idempotencyKey: 'expire' }), { code: 'owner_confirmation_required' })
  })
  assert.equal(db.prepare('SELECT count(*) AS n FROM e25_owner_confirmations').get().n, 0)
})

test('business rollback also rolls back consumption and a subsequent replay cannot write', t => {
  const { db, confirmation, bind, scope, input, projects } = setup(t)
  db.exec(`CREATE TRIGGER fail_e25_cleanup BEFORE INSERT ON e21_cleanup_intents BEGIN SELECT RAISE(ABORT,'fail'); END;`)
  confirmation.withConfirmation(bind, input, 'rollback', request => {
    assert.throws(() => projects.execute('project_delete', request, scope, { idempotencyKey: 'rollback' }), /fail/)
    assert.equal(db.prepare('SELECT consumed_at FROM e25_owner_confirmations').get().consumed_at, null)
    db.exec('DROP TRIGGER fail_e25_cleanup')
    projects.execute('project_delete', request, scope, { idempotencyKey: 'rollback' })
    assert.equal(confirmation.consumeConfirmation(db, { ...bind, confirmation: request.confirmation }), false)
  })
  assert.equal(db.prepare('SELECT count(*) AS n FROM e21_cleanup_intents').get().n, 1)
})

test('a concurrent change after proof cannot authorize a new revision', async t => {
  const { db, projects, scope, input, manager } = setup(t)
  const command = manager(() => {
    projects.execute('workspace_archive', { id: input.workspaceId, expectedRevision: 1 }, scope)
    return true
  })
  await assert.rejects(command.execute('project_delete', input, scope), { code: 'conflict' })
  assert.equal(db.prepare('SELECT count(*) AS n FROM e25_owner_confirmations').get().n, 0)
})

test('concurrent approval of the same workspace request creates a single durable deletion and receipt', async t => {
  const { db, scope, projects, input, manager } = setup(t)
  const workspace = projects.execute('workspace_archive', { id: input.workspaceId, expectedRevision: 1 }, scope)
  const request = { id: workspace.id, expectedRevision: workspace.revision }
  let release
  const wait = new Promise(resolve => { release = resolve })
  const proof = async details => {
    assert.equal(details.revision, workspace.revision)
    assert.match(details.impact, /workspace and all of its projects/)
    await wait
    return true
  }
  const opts = { idempotencyKey: 'workspace-once' }
  const one = manager(proof).execute('workspace_delete', request, scope, opts)
  const two = manager(proof).execute('workspace_delete', request, scope, opts)
  release()
  const [first, second] = await Promise.all([one, two])
  assert.deepEqual(first, second)
  assert.equal(first.status, 'deleted')
  assert.equal(first.revision, 3)
  assert.equal(db.prepare('SELECT count(*) AS n FROM e25_owner_confirmations').get().n, 1)
  assert.equal(db.prepare('SELECT count(*) AS n FROM e21_cleanup_intents').get().n, 1)
})
