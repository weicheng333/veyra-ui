import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const cli = '.agents/skills/veyra-design-integration/scripts/handoff.mjs'
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })

test('profile contains the current matrix identity, project profile and offline product standard', () => {
  const result = run('profile')
  assert.equal(result.status, 0, result.stderr)
  const { sourceFingerprint } = JSON.parse(readFileSync('packages/theme-flat-glass/components/coverage.json')).appearanceCapabilities
  assert.ok(result.stdout.includes(sourceFingerprint))
  assert.match(result.stdout, /profileId \/ revision/)
  assert.match(result.stdout, /MaterialShowcaseContainer/)
  assert.match(result.stdout, /## 8\. v1\.1 → v1\.2/)
})

test('the supplied Select example can be inspected inside the docs package, never applied', () => {
  const result = run('inspect', 'docs/guides/DESIGN_HANDOFF_EXAMPLE.md', 'docs')
  assert.equal(result.status, 0, result.stderr)
  const data = JSON.parse(result.stdout)
  assert.equal(data.baselineClaim, 'Calibrating')
  assert.equal(data.productionAuthorized, false)
  assert.deepEqual(data.issues, [])
})

test('missing inputs, incompatible versions and unavailable or external attachments are reported', t => {
  const dir = mkdtempSync(join(tmpdir(), 'veyra-handoff-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  assert.notEqual(run('inspect').status, 0)
  const file = join(dir, 'handoff.json')
  writeFileSync(file, JSON.stringify({ identity: { contractVersion: 2 }, baseline: { status: 'Approved' },
    sources: [{ path: '../outside.png' }], artifacts: [{ path: 'absent.html' }] }))
  const result = run('inspect', file)
  assert.equal(result.status, 1)
  const data = JSON.parse(result.stdout)
  assert.equal(data.productionAuthorized, false)
  for (const prefix of ['Unsupported contractVersion','Outside package','Unavailable package attachment','Review missing section']) {
    assert.ok(data.issues.some(x => x.startsWith(prefix)))
  }
  assert.ok(data.review.some(x => x.includes('traceable user confirmation')))
})
