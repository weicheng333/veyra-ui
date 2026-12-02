import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { openSnapshotStore } from '../src/snapshot-store.mjs'

const worker = new URL('./fixtures/storage-worker.mjs', import.meta.url)
const workspace1 = { id: 'workspace-01', revision: 1, status: 'active', name: 'Workspace', ownerId: 'owner-01' }
const workspace2 = { ...workspace1, revision: 2, name: 'Updated workspace' }
const project1 = { ...workspace1, id: 'project-01', workspaceId: workspace1.id, name: 'Settings' }

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'veyrui-e20-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return join(dir, 'test.sqlite')
}

function launch(t, filename, mode, payload) {
  const child = fork(worker, [filename, mode, JSON.stringify(payload)], { stdio: ['ignore', 'pipe', 'pipe', 'ipc'] })
  let output = ''
  let stderr = ''
  child.stdout.setEncoding('utf8').on('data', chunk => { output += chunk })
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk })
  t.after(() => child.kill('SIGKILL'))
  const done = once(child, 'close').then(([code, signal]) => ({ code, signal, output, stderr }))
  return { child, done }
}

function entry(kind, snapshot, expectedRevision = snapshot.revision - 1) {
  return { kind, snapshot, expectedRevision }
}

test('validates JSON before persistence and keeps versioned history', t => {
  const store = openSnapshotStore(fixture(t))
  try {
    assert.throws(
      () => store.appendBatch([entry('Workspace', { ...workspace1, unknown: true })]),
      { code: 'INVALID_PAYLOAD' },
    )
    assert.throws(() => store.appendBatch([entry('Workspace', workspace1, 1)]), { code: 'INVALID_REVISION' })
    assert.deepEqual(store.appendBatch([entry('Workspace', workspace1), entry('Project', project1)]), [
      { id: workspace1.id, revision: 1 },
      { id: project1.id, revision: 1 },
    ])
    store.appendBatch([entry('Workspace', workspace2)])
    assert.deepEqual(store.get('Workspace', { id: workspace1.id, revision: 1 }), workspace1)
    assert.deepEqual(store.listHistory('Workspace', workspace1.id), [workspace1, workspace2])
    assert.equal(store.get('Workspace', { id: workspace1.id, revision: 3 }), null)
  } finally {
    store.close()
  }
})

test('rolls back an earlier insert when a later snapshot conflicts', t => {
  const store = openSnapshotStore(fixture(t))
  try {
    store.appendBatch([entry('Workspace', workspace1)])
    assert.throws(
      () => store.appendBatch([entry('Project', project1), entry('Workspace', workspace1)]),
      { code: 'REVISION_CONFLICT' },
    )
    assert.deepEqual(store.listHistory('Project', project1.id), [])
    assert.deepEqual(store.listHistory('Workspace', workspace1.id), [workspace1])
    store.appendBatch([entry('Workspace', workspace2), entry('Project', project1)])
    assert.deepEqual(store.listHistory('Workspace', workspace1.id), [workspace1, workspace2])
    assert.deepEqual(store.listHistory('Project', project1.id), [project1])
  } finally {
    store.close()
  }
})

test('competing writes from two processes produce one commit and one conflict', { timeout: 15000 }, async t => {
  const filename = fixture(t)
  const store = openSnapshotStore(filename)
  store.appendBatch([entry('Workspace', workspace1)])
  store.close()
  const contenders = [workspace2, { ...workspace2, name: 'Competing workspace' }]
  const processes = contenders.map(snapshot => launch(t, filename, 'compete', [entry('Workspace', snapshot)]))
  for (const { child } of processes) child.send('go')
  const results = await Promise.all(processes.map(({ done }) => done))
  assert.deepEqual(results.map(result => result.code), [0, 0], JSON.stringify(results))
  assert.deepEqual(results.map(result => result.output).sort(), [
    'REVISION_CONFLICT',
    JSON.stringify([{ id: workspace1.id, revision: 2 }]),
  ])
  const reopened = openSnapshotStore(filename)
  try {
    const winner = results.findIndex(result => result.output !== 'REVISION_CONFLICT')
    assert.deepEqual(reopened.listHistory('Workspace', workspace1.id), [workspace1, contenders[winner]])
  } finally {
    reopened.close()
  }
})

test('a new process recovers committed history after killing a writer between batch inserts', { timeout: 15000 }, async t => {
  const filename = fixture(t)
  const store = openSnapshotStore(filename)
  store.appendBatch([entry('Workspace', workspace1)])
  store.close()

  const batch = [entry('Workspace', workspace2), entry('Project', project1)]
  const { child, done } = launch(t, filename, 'kill-during-batch', batch)
  const inserted = once(child.stdout, 'data').then(([message]) => message)
  assert.equal(await Promise.race([inserted, done]), 'inserted without commit\n')
  child.kill('SIGKILL')
  assert.equal((await done).signal, 'SIGKILL')

  const restored = await launch(t, filename, 'read', [
    { kind: 'Workspace', id: workspace1.id },
    { kind: 'Project', id: project1.id },
  ]).done
  assert.equal(restored.code, 0, restored.stderr)
  assert.deepEqual(JSON.parse(restored.output), [[workspace1], []])

  const reopened = openSnapshotStore(filename)
  try {
    reopened.appendBatch(batch)
    assert.deepEqual(reopened.listHistory('Workspace', workspace1.id), [workspace1, workspace2])
    assert.deepEqual(reopened.listHistory('Project', project1.id), [project1])
  } finally {
    reopened.close()
  }
})

test('opening a database with a different registry digest is refused', t => {
  const filename = fixture(t)
  openSnapshotStore(filename).close()
  const raw = new DatabaseSync(filename)
  raw.exec("UPDATE contract_meta SET sha256 = 'different' WHERE singleton = 1")
  raw.close()
  assert.throws(() => openSnapshotStore(filename), { code: 'UNSUPPORTED_REGISTRY' })
})

test('the original E20 registry digest remains usable without rewriting its snapshots', t => {
  const filename = fixture(t)
  const initial = openSnapshotStore(filename)
  initial.appendBatch([entry('Workspace', workspace1)])
  initial.close()

  const originalDigest = '6ffb218ba20262ec208e57cecedf287f22afdca37f4551ef710157fe85f9f997'
  const raw = new DatabaseSync(filename)
  raw.prepare('UPDATE contract_meta SET sha256 = ? WHERE singleton = 1').run(originalDigest)
  raw.close()

  const reopened = openSnapshotStore(filename)
  try {
    assert.deepEqual(reopened.get('Workspace', { id: workspace1.id, revision: 1 }), workspace1)
    reopened.appendBatch([entry('Workspace', workspace2)])
    assert.deepEqual(reopened.listHistory('Workspace', workspace1.id), [workspace1, workspace2])
  } finally {
    reopened.close()
  }
  const check = new DatabaseSync(filename, { readOnly: true })
  try {
    assert.equal(check.prepare('SELECT sha256 FROM contract_meta').get().sha256, originalDigest)
  } finally {
    check.close()
  }
})
