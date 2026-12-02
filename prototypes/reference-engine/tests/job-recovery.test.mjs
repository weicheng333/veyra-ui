import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import { openJobQueue } from '../src/jobs/queue.mjs'
import { openScopedCache } from '../src/cache/scoped-cache.mjs'
import { validateContract } from '../src/contracts.mjs'

const worker = new URL('./fixtures/job-worker.mjs', import.meta.url)
const scope = { ownerId: 'owner-1', workspaceId: 'workspace-1', projectId: 'project-1' }
const otherProject = { ...scope, projectId: 'project-2' }
const otherWorkspace = { ...scope, workspaceId: 'workspace-2' }
const otherOwner = { ...scope, ownerId: 'owner-2' }
const source = { sourceId: 'source-1', sourceRevision: '7', authorizationVersion: 'grant-2' }
const input = { source, idempotencyKey: 'request-1', operation: 'reference_search', payload: { task: 'Find settings', pageId: 'settings' } }
const result = { items: [{ ref: { id: 'sample', revision: 1 }, score: 1, reason: 'Synthetic sample' }], gaps: [] }
const settings = { leaseMs: 30, backoffBaseMs: 10, maxBackoffMs: 15, maxAttempts: 3 }

function fixture(t) {
  const path = mkdtempSync(join(tmpdir(), 'veyrui-jobs-'))
  t.after(() => rmSync(path, { force: true, recursive: true }))
  const filename = join(path, 'prototype.sqlite')
  const clock = { at: 1_000 }
  const approve = ({ scope: candidate }) => candidate.ownerId === scope.ownerId
  const open = options => openJobQueue(filename, { ...settings, now: () => clock.at, authorize: approve, ...options })
  return { filename, clock, approve, open }
}

function startWorker(t, filename, mode, now) {
  const child = fork(worker, [filename, mode, JSON.stringify({ scope, input, now, settings })],
    { stdio: ['ignore', 'ignore', 'pipe', 'ipc'] })
  let errors = ''
  child.stderr.setEncoding('utf8').on('data', data => { errors += data })
  t.after(() => child.kill('SIGKILL'))
  const done = once(child, 'close').then(([code, signal]) => ({ code, signal, errors }))
  const receive = async () => {
    const record = await Promise.race([
      once(child, 'message').then(([message]) => ({ message })),
      done.then(exit => ({ exit })),
    ])
    assert.ok(Object.hasOwn(record, 'message'), JSON.stringify(record.exit))
    return record.message
  }
  return { child, done, receive, ready: receive() }
}

function failure(code, retryable = true) {
  return { code, message: 'Synthetic connector failure', requestId: 'worker-request', retryable }
}

test('canonical idempotency receipts persist and stay in the exact owner, workspace and project scope', t => {
  const { open } = fixture(t)
  const queue = open()
  const digest = createHash('sha256').update('{"pageId":"settings","task":"Find settings"}').digest('hex')
  const first = queue.submit(scope, { ...input, requestDigest: digest })
  assert.equal(first.status, 'queued')
  assert.deepEqual(queue.submit(scope, { ...input, payload: { pageId: 'settings', task: 'Find settings' } }), first)
  assert.throws(() => queue.submit(scope, { ...input, requestDigest: 'forged' }), { code: 'invalid_input' })
  assert.throws(() => queue.submit(scope, { ...input, payload: { task: 'Different' } }), { code: 'conflict' })
  assert.throws(() => queue.submit(scope, { ...input, operation: 'reference_inspect' }), { code: 'conflict' })
  assert.throws(() => queue.submit(scope, { ...input, source: { ...source, sourceRevision: '8' } }), { code: 'conflict' })
  for (const other of [otherProject, otherWorkspace, otherOwner]) {
    assert.throws(() => queue.get(other, first.jobId), { code: 'not_found' })
    assert.throws(() => queue.cancel(other, first.jobId), { code: 'not_found' })
  }
  assert.notEqual(queue.submit(otherProject, input).jobId, first.jobId)
  const assignment = queue.claim('worker')
  assert.equal(assignment.job.jobId, first.jobId)
  assert.equal(assignment.job.requestDigest, digest)
  assert.deepEqual(queue.complete(assignment.lease, result), { jobId: first.jobId, status: 'succeeded', result })
  queue.close()

  const reopened = open()
  t.after(() => reopened.close())
  assert.deepEqual(reopened.submit(scope, input), { jobId: first.jobId, status: 'succeeded', result })
  assert.throws(() => reopened.complete(assignment.lease, null), { code: 'conflict' })
})

test('concurrent same-key submissions across processes create one job and one receipt', { timeout: 15000 }, async t => {
  const { filename, clock, open } = fixture(t)
  open().close()
  const children = [startWorker(t, filename, 'submit', clock.at), startWorker(t, filename, 'submit', clock.at)]
  assert.deepEqual(await Promise.all(children.map(({ ready }) => ready)), [{ ready: true }, { ready: true }])

  const pending = children.map(({ receive }) => receive())
  for (const { child } of children) child.send('go')
  const [first, second] = await Promise.all(pending)
  assert.equal(first.status, 'queued')
  assert.deepEqual(first, second)
  for (const { done } of children) assert.equal((await done).code, 0)

  const queue = open()
  t.after(() => queue.close())
  const { lease } = queue.claim('worker')
  assert.equal(lease.jobId, first.jobId)
  assert.equal(queue.claim('other-worker'), null)
  assert.deepEqual(queue.complete(lease, result), { jobId: first.jobId, status: 'succeeded', result })
  assert.equal(queue.claim('worker'), null)
})

test('a killed worker lease is recovered after backoff, and the stale token cannot commit', { timeout: 15000 }, async t => {
  const { filename, clock, open } = fixture(t)
  const queue = open()
  const ticket = queue.submit(scope, input)
  queue.close()

  const process = startWorker(t, filename, 'lease', clock.at)
  assert.deepEqual(await process.ready, { ready: true })
  const claimed = process.receive()
  process.child.send('go')
  const original = await claimed
  assert.equal(original.job.jobId, ticket.jobId)
  process.child.kill('SIGKILL')
  assert.equal((await process.done).signal, 'SIGKILL')

  const reopened = open()
  t.after(() => reopened.close())
  clock.at = original.lease.expiresAt - 1
  assert.equal(reopened.claim('replacement'), null)
  clock.at = original.lease.expiresAt
  assert.throws(() => reopened.complete(original.lease, result), { code: 'conflict' })
  assert.equal(reopened.claim('replacement'), null)
  clock.at += settings.backoffBaseMs
  const replacement = reopened.claim('replacement')
  assert.equal(replacement.job.attempt, 2)
  assert.notEqual(replacement.lease.token, original.lease.token)
  assert.throws(() => reopened.fail(original.lease, failure('source_unavailable')), { code: 'conflict' })
  assert.deepEqual(reopened.complete(replacement.lease, result), { jobId: ticket.jobId, status: 'succeeded', result })
  assert.throws(() => reopened.complete(original.lease, { stale: true }), { code: 'conflict' })
})

test('temporary failures back off within the configured bound and produce a terminal contract Error', t => {
  const { clock, open } = fixture(t)
  const queue = open()
  t.after(() => queue.close())
  const ticket = queue.submit(scope, input)
  const error = failure('source_unavailable')
  const first = queue.claim('worker')
  assert.throws(() => queue.fail(first.lease, { message: 'no code' }), { code: 'invalid_input' })
  assert.equal(queue.get(scope, ticket.jobId).status, 'running')
  assert.deepEqual(queue.fail(first.lease, error), ticket)

  clock.at += 9
  assert.equal(queue.claim('worker'), null)
  clock.at += 1
  assert.deepEqual(queue.fail(queue.claim('worker').lease, error), ticket)
  clock.at += 14
  assert.equal(queue.claim('worker'), null)
  clock.at += 1
  const third = queue.claim('worker')
  assert.equal(third.job.attempt, 3)
  const expected = { jobId: ticket.jobId, status: 'failed', error }
  assert.deepEqual(queue.fail(third.lease, error), expected)
  validateContract('Error', queue.get(scope, ticket.jobId).error)
  assert.deepEqual(queue.submit(scope, input), expected)
  clock.at += 100
  assert.equal(queue.claim('worker'), null)

  const next = queue.submit(scope, { ...input, idempotencyKey: 'not-found' })
  assert.equal(queue.fail(queue.claim('worker').lease, failure('not_found')).status, 'failed')
  assert.equal(queue.get(scope, next.jobId).error.code, 'not_found')
})

test('expired leases exhaust the attempt budget even when a replacement never completes', t => {
  const { clock, open } = fixture(t)
  const queue = open({ maxAttempts: 1 })
  t.after(() => queue.close())
  const ticket = queue.submit(scope, input)
  const original = queue.claim('worker')
  clock.at = original.lease.expiresAt
  assert.equal(queue.claim('replacement'), null)
  const final = queue.get(scope, ticket.jobId)
  assert.equal(final.status, 'failed')
  assert.equal(final.error.code, 'source_unavailable')
})

test('source throttle survives connection restart and blocks its source until Retry-After while other jobs proceed', t => {
  const { clock, open } = fixture(t)
  const queue = open({ maxRunningPerSource: 1 })
  const first = queue.submit(scope, input)
  const second = queue.submit(otherProject, { ...input, idempotencyKey: 'same-source' })
  const third = queue.submit(otherProject, {
    ...input, idempotencyKey: 'other-source', source: { ...source, sourceId: 'source-2' },
  })
  const initial = queue.claim('worker-1')
  assert.equal(initial.job.jobId, first.jobId)
  const other = queue.claim('worker-2')
  assert.equal(other.job.jobId, third.jobId)
  assert.equal(queue.claim('worker-3'), null)
  assert.deepEqual(queue.fail(initial.lease, failure('rate_limited'), { retryAfterMs: 80 }), first)
  assert.deepEqual(queue.complete(other.lease, result).result, result)
  queue.close()

  const reopened = open({ maxRunningPerSource: 1 })
  t.after(() => reopened.close())
  clock.at += 79
  assert.equal(reopened.claim('worker-3'), null)
  clock.at += 1
  assert.equal(reopened.claim('worker-3').job.jobId, second.jobId)
})

test('project concurrency limits and minimum source intervals do not block an independent scope', t => {
  const { clock, open } = fixture(t)
  const queue = open({ maxRunningPerProject: 1, minSourceIntervalMs: 30 })
  t.after(() => queue.close())
  const first = queue.submit(scope, input)
  const source2 = { ...source, sourceId: 'source-2' }
  const sameProject = queue.submit(scope, { ...input, source: source2, idempotencyKey: 'same-project' })
  const sameSource = queue.submit(otherProject, input)
  const independent = queue.submit(otherProject, { ...input, source: source2, idempotencyKey: 'other-source' })
  const a = queue.claim('worker-1')
  assert.equal(a.job.jobId, first.jobId)
  const b = queue.claim('worker-2')
  assert.equal(b.job.jobId, independent.jobId)
  queue.complete(a.lease, result)
  queue.complete(b.lease, result)
  assert.equal(queue.claim('worker-3'), null)
  clock.at += 30
  assert.equal(queue.claim('worker-3').job.jobId, sameProject.jobId)
  assert.equal(queue.claim('worker-4').job.jobId, sameSource.jobId)
})

test('cancellation fences a running worker, and renewal prevents early take-over', t => {
  const { clock, open } = fixture(t)
  const queue = open()
  t.after(() => queue.close())
  const ticket = queue.submit(scope, input)
  const first = queue.claim('worker')
  clock.at += 20
  assert.equal(queue.renew(first.lease).expiresAt, clock.at + 30)
  clock.at += 10
  assert.equal(queue.claim('second-worker'), null)
  const cancelled = queue.cancel(scope, ticket.jobId)
  assert.equal(cancelled.status, 'cancelled')
  assert.deepEqual(queue.submit(scope, input), cancelled)
  assert.throws(() => queue.complete(first.lease, result), { code: 'conflict' })
  assert.deepEqual(queue.cancel(scope, ticket.jobId), cancelled)
})

test('revocation and archiving at completion reject the result and stale receipt lookup', t => {
  const { filename, approve, open } = fixture(t)
  let allowed = true
  const actions = []
  const queue = open({
    authorize: request => {
      actions.push(request.action)
      return allowed && request.context.requiredAction === 'inspect' && approve(request)
    },
  })
  t.after(() => queue.close())
  const inspected = { ...input, payload: { ...input.payload, requiredAction: 'inspect' } }
  assert.throws(() => queue.submit(scope, input), { code: 'forbidden' })
  const ticket = queue.submit(scope, inspected)
  const claimed = queue.claim('worker')
  allowed = false
  const denied = queue.complete(claimed.lease, result)
  assert.equal(denied.status, 'failed')
  assert.equal(denied.error.code, 'forbidden')
  assert.equal(Object.hasOwn(denied, 'result'), false)
  assert.throws(() => queue.get(scope, ticket.jobId), { code: 'not_found' })
  assert.throws(() => queue.submit(scope, inspected), { code: 'forbidden' })
  assert.deepEqual(actions, ['submit', 'submit', 'claim', 'complete', 'read', 'submit'])
  const db = new DatabaseSync(filename, { readOnly: true })
  assert.equal(db.prepare('SELECT result FROM engine_jobs WHERE id = ?').get(ticket.jobId).result, null)
  db.close()
})

test('cache keys include scope, query, platform, source and grant version, with live hit authorization', t => {
  const { filename, clock } = fixture(t)
  let permission = true
  const actions = []
  const cache = openScopedCache(filename, {
    now: () => clock.at,
    authorize: ({ action, context }) => {
      actions.push(action)
      return permission && context.query.task === 'Find settings'
    },
  })
  t.after(() => cache.close())
  const descriptor = { source: { ...source, connectorVersion: '1.2' }, query: input.payload, platform: 'web', operation: input.operation }
  assert.deepEqual(cache.put(scope, descriptor, result, { ttlMs: 20 }), { expiresAt: clock.at + 20 })
  const normalized = { ...descriptor, query: { pageId: 'settings', task: 'Find settings' } }
  assert.deepEqual(cache.get(scope, normalized), { value: result, expiresAt: 1020 })
  for (const candidate of [otherProject, otherWorkspace, otherOwner]) {
    assert.equal(cache.get(candidate, descriptor), null)
  }
  for (const variant of [
    { ...descriptor, platform: 'mobile' },
    { ...descriptor, source: { ...descriptor.source, sourceId: 'source-2' } },
    { ...descriptor, source: { ...descriptor.source, sourceRevision: '8' } },
    { ...descriptor, source: { ...descriptor.source, connectorVersion: '2.0' } },
    { ...descriptor, source: { ...descriptor.source, authorizationVersion: 'grant-3' } },
  ]) {
    assert.equal(cache.get(scope, variant), null)
  }

  permission = false
  assert.throws(() => cache.get(scope, descriptor), { code: 'forbidden' })
  assert.throws(() => cache.put(scope, descriptor, result, { ttlMs: 20 }), { code: 'forbidden' })
  assert.ok(actions.includes('cache-read') && actions.includes('cache-write'))
  assert.equal(cache.purgeScope(scope, { sourceId: source.sourceId }), 1)
  permission = true
  assert.equal(cache.get(scope, descriptor), null)

  cache.put(scope, descriptor, result, { ttlMs: 20 })
  cache.put(otherProject, descriptor, result, { ttlMs: 30 })
  clock.at += 20
  assert.equal(cache.get(scope, descriptor), null)
  assert.deepEqual(cache.get(otherProject, descriptor), { value: result, expiresAt: 1030 })
})

test('a permission to cancel an existing receipt does not grant read access to the result', t => {
  const { open, approve } = fixture(t)
  const queue = open({ authorize: request => request.action !== 'read' && approve(request) })
  t.after(() => queue.close())
  const { jobId } = queue.submit(scope, input)
  assert.deepEqual(queue.complete(queue.claim('worker').lease, result), { jobId, status: 'succeeded', result })
  assert.throws(() => queue.get(scope, jobId), { code: 'not_found' })
  assert.throws(() => queue.submit(scope, input), { code: 'forbidden' })
  assert.deepEqual(queue.cancel(scope, jobId), { jobId, status: 'succeeded' })
})
