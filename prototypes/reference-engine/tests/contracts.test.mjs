import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  definitionNames,
  operationNames,
  registryId,
  validateContract,
  validateOperationInput,
  validateOperationOutput,
} from '../src/contracts.mjs'
import { domainExamples, operationExamples } from './fixtures/contract-examples.mjs'

const invalid = { code: 'INVALID_PAYLOAD' }

test('every registered definition compiles and rejects a null payload', () => {
  assert.equal(definitionNames.length, 115)
  assert.equal(operationNames.length, 40)
  for (const name of definitionNames) {
    assert.throws(() => validateContract(name, null), invalid, name)
  }
  for (const name of operationNames) {
    assert.throws(() => validateOperationInput(name, null), invalid, name)
    assert.throws(() => validateOperationOutput(name, null), invalid, name)
  }
})

test('every domain definition validates a representative fixture', () => {
  const domainNames = definitionNames.filter(name => !/_(Input|Output)$/.test(name))
  assert.equal(domainNames.length, 35)
  assert.deepEqual(Object.keys(domainExamples).sort(), domainNames.sort())
  for (const [name, payload] of Object.entries(domainExamples)) {
    assert.deepEqual(validateContract(name, payload), payload, name)
  }
})

test('only proposal-2 rules can read the derived parent predicates', () => {
  const rules = [domainExamples.ContextCompositionRule]
  assert.deepEqual(validateOperationOutput('rules_get', { ruleVersion: 'proposal-2', rules }).rules, rules)
  assert.throws(() => validateOperationOutput('rules_get', { ruleVersion: 'proposal-1', rules }), invalid)
  assert.throws(() => validateContract('CompositionNode', {
    ...domainExamples.CompositionNode,
    parent: { resolution: 'known', material: 'glass' },
  }), invalid)
})

test('every operation validates a representative input and output fixture', () => {
  assert.deepEqual(Object.keys(operationExamples).sort(), [...operationNames].sort())
  for (const [name, [input, output]] of Object.entries(operationExamples)) {
    assert.deepEqual(validateOperationInput(name, input), input, name)
    assert.deepEqual(validateOperationOutput(name, output), output, name)
  }
})

test('project create fixtures validate shape in both directions', () => {
  const input = { workspaceId: 'workspace-01', name: 'Settings' }
  const output = { ...input, id: 'project-01', revision: 1, status: 'active', ownerId: 'owner-01' }
  assert.deepEqual(validateOperationInput('project_create', input), input)
  assert.deepEqual(validateOperationOutput('project_create', output), output)
  assert.throws(() => validateOperationInput('project_create', { name: input.name }), invalid)
  assert.throws(() => validateOperationInput('project_create', { ...input, unknown: null }), invalid)
  assert.throws(() => validateOperationOutput('project_create', input), invalid)
  assert.throws(() => validateOperationOutput('project_create', { ...output, unknown: null }), invalid)
  assert.throws(() => validateOperationOutput('project_create', { ...output, revision: 0 }), invalid)
})

test('URI, timestamp, anyOf, if/then and nested references are enforced', () => {
  const rightsEvidence = { kind: 'license', evidenceRef: 'rights-01', declaredUses: ['link'], statement: 'Sample' }
  const reference = { sourceId: 'source-01', category: 'settings', rightsEvidence }
  const url = 'https://example.com/settings'
  assert.deepEqual(validateOperationInput('reference_store', { ...reference, url }), { ...reference, url })
  assert.throws(() => validateOperationInput('reference_store', reference), invalid)
  assert.throws(() => validateOperationInput('reference_store', { ...reference, url: 'settings' }), invalid)

  const item = { id: 'item-01', revision: 1 }
  const structure = { item, mode: 'structure' }
  const visual = { item, mode: 'visual', deliveryReceipt: 'receipt-01' }
  assert.deepEqual(validateOperationInput('reference_extract', structure), structure)
  assert.throws(() => validateOperationInput('reference_extract', { ...visual, hostFindings: [] }), invalid)
  const observation = { kind: 'region', value: 'list', origin: 'observed', locator: '#list', author: 'sample' }
  assert.deepEqual(
    validateOperationInput('reference_extract', { ...visual, hostFindings: [observation] }),
    { ...visual, hostFindings: [observation] },
  )
  assert.throws(() => validateOperationInput('reference_extract', { ...structure, item: { id: item.id } }), invalid)

  const rights = { actions: ['inspect'], basis: 'license', checkedAt: '2026-11-20T00:00:00Z' }
  assert.deepEqual(validateContract('Rights', rights), rights)
  assert.throws(() => validateContract('Rights', { ...rights, checkedAt: '2026-11-20' }), invalid)
})

test('unsupported registry or unknown operation fails separately from payload validation', () => {
  const input = { workspaceId: 'workspace-01', name: 'Settings' }
  assert.deepEqual(validateOperationInput('project_create', input, registryId), input)
  assert.throws(
    () => validateOperationInput('project_create', input, 'urn:veyrui:v2:contracts'),
    { code: 'UNSUPPORTED_REGISTRY' },
  )
  assert.throws(() => validateOperationInput('unregistered', {}), { code: 'UNKNOWN_DEFINITION' })
})
