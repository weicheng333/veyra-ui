import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import crypto from 'node:crypto'
import path from 'node:path'

const base = 'apps/showcase/src/components/official'
const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json'), 'utf8'))

test('The directory-only example index and compact runtime index match the full manifest', () => {
  const groups = JSON.parse(fs.readFileSync(path.join(base, 'groups.json'), 'utf8'))
  assert.deepEqual(groups, manifest.groups)
  const runtimeIndex = JSON.parse(fs.readFileSync(path.join(base, 'cases-index.json'), 'utf8'))
  assert.equal(runtimeIndex.version, manifest.version)
  const rebuilt = {}
  for (const item of manifest.cases) {
    (rebuilt[item.component] ??= []).push([item.example, item.title[0], item.title[1]])
  }
  assert.deepEqual(runtimeIndex.byComponent, rebuilt)
})

test('Official cases cover all 78 component groups (593 demos) with pinned provenance and theme parity', () => {
  assert.equal(manifest.version, '2.14.7')
  assert.equal(manifest.groups.length, 78)
  assert.equal(manifest.cases.length, 593)

  const seen = new Set()
  for (const item of manifest.cases) {
    assert.ok(!seen.has(item.example), `Duplicate example: ${item.example}`)
    seen.add(item.example)

    const original = fs.readFileSync(path.join(base, 'upstream', item.example + '.vue'), 'utf8')
    assert.equal(crypto.createHash('sha256').update(original).digest('hex'), item.sha256)

    const flat = fs.readFileSync(path.join(base, 'generated/flat-glass', item.example + '.vue'), 'utf8')
    const soft = fs.readFileSync(path.join(base, 'generated/soft-relief', item.example + '.vue'), 'utf8')
    assert.equal(flat.replaceAll('theme-flat-glass', 'theme-soft-relief'), soft)
    assert.doesNotMatch(flat, /<\/?el-[a-z]/, `Unconverted <el-*> tag in ${item.example}`)
    assert.doesNotMatch(flat, /<script\b[^>]*lang=["']tsx["']/, `Unconverted TSX script in ${item.example}`)
    assert.doesNotMatch(flat, /from\s+['"](?:~\/|\.\.\/\.\.\/\.vitepress)/, `Unresolved docs alias in ${item.example}`)
    assert.match(flat, /import \{ V/, `Missing V* import in ${item.example}`)
    assert.match(item.source, /\/blob\/2\.14\.7\/docs\/examples\//)
  }
})

test('Official example manifest restores Button/Input/Segmented and strictly excludes Appearance Mode', () => {
  for (const restored of ['button', 'input', 'segmented']) {
    assert.ok(manifest.groups.includes(restored), `Expected restored group: ${restored}`)
  }
  assert.ok(!manifest.groups.includes('appearance-mode'), 'Appearance Mode must remain excluded')

  const runner = fs.readFileSync(path.join(base, 'OfficialExamples.vue'), 'utf8')
  const softSources = fs.readFileSync(path.join(base, 'sources-soft-relief.ts'), 'utf8')
  const flatSources = fs.readFileSync(path.join(base, 'sources-flat-glass.ts'), 'utf8')
  assert.match(softSources, /query:\s*'\?raw'/)
  assert.match(flatSources, /query:\s*'\?raw'/)
  assert.match(runner, /sourceCode:\s*sources\.value\[key\]/)
})
