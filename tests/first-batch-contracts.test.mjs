import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { registry } from '../scripts/shared-contracts.mjs'
import { registrySha256 } from '../prototypes/reference-engine/src/contracts.mjs'
import { tools } from '../prototypes/reference-engine/interfaces/mcp/server.mjs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const readJson = (path) => JSON.parse(read(path))

test('the shared registry matches the Engine release manifest', () => {
  const { registryId, sha256, definitions } = readJson('../prototypes/reference-engine/contracts/v1.source.json')
  assert.equal(registry.$id, registryId)
  assert.equal(registrySha256, sha256)
  assert.equal(Object.keys(registry.$defs).length, definitions)
})

test('the 20 advertised MCP tools preserve their shared input and output definitions', () => {
  assert.equal(tools.length, 20)
  assert.equal(new Set(tools.map(tool => tool.name)).size, tools.length)

  for (const tool of tools) {
    for (const direction of ['Input', 'Output']) {
      const definition = `${tool.name}_${direction}`
      const toolSchema = tool[`${direction.toLowerCase()}Schema`]
      assert.deepEqual(toolSchema.$defs[definition], registry.$defs[definition], definition)
      const { $schema, $defs, ...root } = toolSchema
      assert.equal($schema, registry.$schema)
      assert.deepEqual(root, { type: 'object', ...$defs[definition] }, definition)
    }
  }
})

test('the theme metadata identifies the exact ruleset and compatible theme version', () => {
  const { theme } = readJson('../packages/theme-flat-glass/components/metadata.json')
  const { ruleVersion, rules } = readJson('../packages/theme-flat-glass/components/composition-rules.proposal-2.json')
  assert.equal(theme.ruleVersion, ruleVersion)
  assert.equal(readJson('../packages/theme-flat-glass/components/composition-rules.json').ruleVersion, 'proposal-1')
  assert.ok(rules.length > 0)
  for (const rule of rules) assert.equal(rule.themeVersion, theme.themeVersion, rule.id)
})
