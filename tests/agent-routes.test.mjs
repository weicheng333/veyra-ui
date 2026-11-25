import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'

const root = new URL('../', import.meta.url)
const route = new URL('docs/guides/AGENT_ROUTING.md', root)
const read = url => readFileSync(url, 'utf8')
const guide = read(route)
const rows = new Map([...guide.matchAll(/^\| ([\w@/-]+) \| ([\d.]+) \| (.+) \|$/gm)]
  .map(([, name, version, usage]) => [name, { version, usage }]))
const manifest = JSON.parse(read(new URL('apps/showcase/package.json', root)))
const installed = Object.fromEntries(Object.keys(manifest.dependencies).map(name => [
  name, JSON.parse(read(new URL('apps/showcase/node_modules/' + name + '/package.json', root))).version,
]))

function checkVersions(versions, reviewed = rows) {
  assert.deepEqual([...reviewed.keys()].sort(), Object.keys(versions).sort(), 'Review added or removed Showcase capabilities')
  for (const [name, version] of Object.entries(versions)) assert.equal(reviewed.get(name).version, version, 'Review usage for ' + name)
}

test('Agent entry reaches existing rules and source examples', () => {
  assert.ok(read(new URL('AGENTS.md', root)).includes('(docs/guides/AGENT_ROUTING.md)'))
  for (const [, path] of guide.matchAll(/\]\(([^)]+)\)/g)) assert.ok(statSync(new URL(path, route)).isFile(), path)
})

test('Select, Tree and locale switching routes lead to real calls', () => {
  for (const [name, path, api] of [
    ['element-plus', '../../apps/showcase/src/views/ThemeComponents.vue', '<el-select'],
    ['element-plus', '../../apps/showcase/src/components/DataDisplayPreview.vue', '<el-tree '],
    ['vue-i18n', '../../apps/showcase/src/i18n/index.ts', 'export function setLocale('],
  ]) {
    assert.ok(rows.get(name).usage.includes('(' + path + ')'))
    assert.ok(read(new URL(path, route)).includes(api))
  }
})

test('Installed dependencies match reviewed routes; upgrades, additions and removals require review', () => {
  checkVersions(installed)
  assert.throws(() => checkVersions({ ...installed, 'element-plus': '99.0.0' }), /Review usage for element-plus/)
  assert.throws(() => checkVersions({ ...installed, fixture: '1.0.0' }), /added or removed/)
  const { vue, ...removed } = installed
  assert.throws(() => checkVersions(removed), /added or removed/)
  const updatedGuide = new Map(rows)
  updatedGuide.set('element-plus', { ...rows.get('element-plus'), version: '99.0.0' })
  checkVersions({ ...installed, 'element-plus': '99.0.0' }, updatedGuide)
})
