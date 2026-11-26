import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { validateContract } from '../scripts/shared-contracts.mjs'
import {
  assertCompositionRules,
  getCompositionRules,
  validateComposition,
  validatorVersion,
} from '../validator/composition.mjs'

const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const historical = readJson('./fixtures/composition-rules.json')
const manifest = readJson('../validator/build-info.json')
const themeVersion = manifest.themeVersion
const node = (id, fields = {}) => ({
  id, themeVersion, role: 'object', material: 'glass', adapter: 'native-css', state: 'default',
  mountContext: 'inline', ...fields,
})
const run = (nodes, ruleVersion = 'proposal-2', selectedTheme = themeVersion) =>
  validateComposition({ themeVersion: selectedTheme, ruleVersion, nodes })
const codes = ({ diagnostics }) => diagnostics.map(({ nodeId, ruleId, severity }) => [nodeId, ruleId, severity])
const withoutDetails = ({ diagnostics }) => diagnostics.map(({ nodeId, ruleId, severity }) => ({ nodeId, ruleId, severity }))
const expectedSort = items => [...items].sort((a, b) => a.nodeId.localeCompare(b.nodeId) || a.ruleId.localeCompare(b.ruleId))
const carrier = node('panel')
const card = fields => node('card', { parentId: 'panel', ...fields })
const nested = [['card', 'nested-glass', 'warning']]
const review = [['card', 'nested-glass-context', 'needsReview']]

test('advertises the current rules separately from the original immutable rules', () => {
  const active = getCompositionRules(themeVersion)
  const previous = getCompositionRules(themeVersion, 'proposal-1')
  assert.equal(active.ruleVersion, 'proposal-2')
  assert.deepEqual(previous, readJson('../packages/theme-flat-glass/components/composition-rules.json'))
  assertCompositionRules(active)
  active.rules.length = 0
  assert.ok(getCompositionRules(themeVersion).rules.length > 0)
})

for (const fixture of historical.cases) {
  test(`proposal-1 replay: ${fixture.name}`, () => {
    const nodes = fixture.nodes.map(({ id, ...fields }) => node(id, fields))
    assert.deepEqual(withoutDetails(run(nodes, 'proposal-1')), expectedSort(fixture.expected))
  })
}

test('glass, light and other known carriers are distinguished without warning on an unknown child', () => {
  assert.deepEqual(codes(run([carrier, card()])), nested)
  for (const material of ['surface', 'inset', 'flat', 'quiet']) {
    assert.deepEqual(codes(run([node('panel', { material }), card()])), [])
    assert.deepEqual(codes(run([carrier, card({ material })])), [])
  }
  assert.deepEqual(codes(run([carrier, card({ material: 'external-material' })])), [])
  assert.deepEqual(codes(run([node('panel', { material: 'unrecognized' }), card()])), review)
  assert.deepEqual(codes(run([node('card')])), [])
  assert.deepEqual(codes(run([node('card', { mountContext: 'unknown' })])), review)
})

test('skips flat layout wrappers and stops at the nearest real material', () => {
  const layout = node('layout', { parentId: 'panel', role: 'layout', material: 'flat' })
  const child = card({ parentId: layout.id })
  assert.deepEqual(codes(run([carrier, layout, child])), nested)
  assert.deepEqual(codes(run([carrier, { ...layout, material: 'surface' }, child])), [])
  assert.deepEqual(codes(run([carrier, { ...layout, mountContext: 'body' }, child])), [])
  assert.deepEqual(codes(run([carrier, { ...layout, mountContext: 'portal' }, child])), review)
  assert.deepEqual(codes(run([{ ...layout, parentId: undefined }, child])), [])
  assert.deepEqual(codes(run([carrier, { ...layout, material: 'glass' }, child])), [
    ...nested,
    ['layout', 'layout-glass', 'warning'],
    ['layout', 'nested-glass', 'warning'],
  ])
})

test('matches inline, body, portal and unknown and prefers specific mount evidence diagnostics', () => {
  assert.deepEqual(codes(run([carrier, card()])), nested)
  assert.deepEqual(codes(run([carrier, card({ mountContext: 'body' })])), [])
  for (const mountContext of ['portal', 'unknown']) {
    assert.deepEqual(codes(run([carrier, card({ mountContext })])), review)
  }
  assert.deepEqual(codes(run([carrier, card({
    role: 'overlay', adapter: 'element-plus', mountContext: 'unknown',
    component: { id: 'select', revision: 1 },
  })])), [
    ['card', 'element-plus-overlay-mount-context', 'needsReview'],
    ['card', 'select-options-surface', 'warning'],
  ])
})

test('rejects duplicate IDs, missing parents and self or multi-node cycles, preserving independent diagnostics', () => {
  const nodes = [
    node('duplicate'), node('duplicate', { parentId: 'duplicate' }),
    node('child-of-duplicate', { parentId: 'duplicate', role: 'skeleton' }),
    node('dangling', { parentId: 'absent' }),
    node('self', { parentId: 'self' }),
    node('a', { parentId: 'b' }), node('b', { parentId: 'a' }),
    node('child-of-cycle', { parentId: 'a' }),
    carrier, card(),
  ]
  const output = run(nodes)
  assert.equal(output.valid, false)
  assert.deepEqual(codes(output), [
    ['a', 'parent-cycle', 'error'], ['b', 'parent-cycle', 'error'],
    ...nested,
    ['child-of-duplicate', 'supporting-light-surface', 'warning'],
    ['dangling', 'missing-parent', 'error'],
    ['duplicate', 'duplicate-node-id', 'error'],
    ['self', 'parent-cycle', 'error'],
  ])
  assert.deepEqual(run([...nodes].reverse()), output)
})

test('reports the actual build and mapping diagnostics in stable node and rule order', () => {
  assert.equal(validatorVersion, manifest.validatorVersion)
  assert.match(validatorVersion, /\+build\.[0-9a-f]{64}$/)
  const invalid = run([
    node('z', { adapter: 'unknown-adapter' }),
    node('a', { themeVersion: 'flat-glass@0.2.0' }),
    node('b', { component: { id: 'drawer', revision: 1 } }),
    node('c', { component: { id: 'card', revision: 2 } }),
    node('d', { component: { id: 'checkbox', revision: 1 }, adapter: 'element-plus' }),
  ])
  assert.equal(invalid.valid, false)
  assert.equal(invalid.validatorVersion, manifest.validatorVersion)
  assert.deepEqual(codes(invalid), [
    ['a', 'theme-version', 'error'],
    ['b', 'component-adapter', 'error'],
    ['c', 'component-version', 'error'],
    ['d', 'component-adapter', 'error'],
    ['z', 'unsupported-adapter', 'error'],
  ])
  for (const nodes of [[carrier, card()], [card({ mountContext: 'unknown' }), carrier]]) {
    const output = run(nodes)
    validateContract('composition_validate_Output', output)
    assert.equal(output.validatorVersion, manifest.validatorVersion)
    assert.equal(output.valid, true)
    assert.deepEqual(run(nodes), output)
    assert.deepEqual(run([...nodes].reverse()), output)
  }
})

test('rejects unrecognized rule or theme versions and the caller cannot provide parent or build data', () => {
  assert.throws(() => run([carrier], 'proposal-3'), { code: 'unsupported_version' })
  assert.throws(() => run([carrier], 'proposal-2', 'flat-glass@1.0.0'), { code: 'unsupported_version' })
  assert.throws(() => run([{ ...carrier, parent: { resolution: 'known', material: 'glass' } }]), { code: 'invalid_input' })
  assert.throws(() => run([node('bad', { material: undefined })]), { code: 'invalid_input' })
  assert.throws(() => validateComposition({
    nodes: [carrier], themeVersion, ruleVersion: 'proposal-2', validatorVersion: 'client-supplied',
  }), { code: 'invalid_input' })
})

test('validates context paths only in proposal-2, rejects paths and operations outside the whitelist', () => {
  const template = getCompositionRules(themeVersion).rules.find(rule => rule.id === 'nested-glass')
  const validatePredicate = (ruleVersion, when) => assertCompositionRules({ ruleVersion, rules: [{ ...template, when }] })
  const context = { all: [{ path: 'parent.material', op: 'eq', value: 'glass' }, { path: 'parent.resolution', op: 'exists' }] }
  assert.doesNotThrow(() => validatePredicate('proposal-2', context))
  assert.throws(() => validatePredicate('proposal-1', context), { code: 'invalid_rule_path' })
  for (const path of ['parent.parent', '__proto__', 'constructor.prototype']) {
    assert.throws(() => validatePredicate('proposal-2', { any: [{ path, op: 'exists' }] }), { code: 'invalid_rule_path' })
  }
  assert.throws(() => validatePredicate('proposal-2', { path: 'material', op: 'eval', value: 'glass' }), { code: 'invalid_input' })
})

test('long flat parent chains are resolved iteratively', () => {
  const layouts = Array.from({ length: 12000 }, (_, i) =>
    node(`layout-${i}`, { material: 'flat', role: 'layout', parentId: i === 0 ? carrier.id : `layout-${i - 1}` }))
  assert.deepEqual(codes(run([card({ parentId: layouts.at(-1).id }), ...layouts.reverse(), carrier])), nested)
})
