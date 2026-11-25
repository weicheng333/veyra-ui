import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isDeepStrictEqual } from 'node:util';
import { validateContract } from '../scripts/shared-contracts.mjs';

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const ruleset = readJson('../packages/theme-flat-glass/components/composition-rules.json');
const theme = readJson('../packages/theme-flat-glass/package.json');
const fixtures = readJson('./fixtures/composition-rules.json');
const themeVersion = `flat-glass@${theme.version}`;

// Exercises the approved node-local comparisons. Inputs and rules are schema-checked
// before this test helper reads them.
function matches(predicate, node) {
  if (predicate.all) return predicate.all.every((child) => matches(child, node));
  if (predicate.any) return predicate.any.some((child) => matches(child, node));

  const value = {
    ...node,
    'component.id': node.component?.id,
    'component.revision': node.component?.revision,
  }[predicate.path];

  switch (predicate.op) {
    case 'exists':
      return value !== undefined;
    case 'eq':
      return isDeepStrictEqual(value, predicate.value);
    case 'in':
      return predicate.value.some((candidate) => isDeepStrictEqual(value, candidate));
    default:
      throw new Error(`Unsupported predicate operator: ${predicate.op}`);
  }
}

function evaluateFixture(fixture) {
  const input = {
    themeVersion,
    ruleVersion: ruleset.ruleVersion,
    nodes: fixture.nodes.map((node) => ({ state: 'default', themeVersion, ...node })),
  };
  validateContract('composition_validate_Input', input);
  validateContract('rules_get_Output', ruleset);

  return input.nodes.flatMap((node) => ruleset.rules
    .filter((rule) => matches(rule.when, node) && !matches(rule.assert, node))
    .map(({ id, severity, reason, remedy }) => {
      const diagnostic = { ruleId: id, nodeId: node.id, severity, reason, remedy };
      validateContract('Diagnostic', diagnostic);
      return diagnostic;
    }));
}

test('versioned rules_get data follows the shared contract and has unique rule identities', () => {
  validateContract('rules_get_Output', ruleset);
  assert.equal(ruleset.ruleVersion, 'proposal-1');

  const ids = ruleset.rules.map((rule) => rule.id);
  assert.deepEqual(ids, Array.from(new Set(ids)).sort());

  for (const rule of ruleset.rules) {
    assert.equal(rule.themeVersion, themeVersion, rule.id);
    assert.equal(rule.revision, 1, rule.id);
    assert.equal(rule.status, 'published', rule.id);
  }
});

for (const fixture of fixtures.cases) {
  test(fixture.name, () => {
    const observed = evaluateFixture(fixture)
      .map(({ ruleId, nodeId, severity }) => ({ ruleId, nodeId, severity }));
    assert.deepEqual(observed, fixture.expected);
  });
}

test('identical child nodes expose the parent-material limit of V1 predicates', () => {
  const [glassParent, lightParent] = fixtures.cases.filter((fixture) => fixture.contextualExpectation);
  assert.deepEqual(glassParent.nodes[1], lightParent.nodes[1]);
  assert.notEqual(glassParent.nodes[0].material, lightParent.nodes[0].material);
  assert.deepEqual(evaluateFixture(glassParent), evaluateFixture(lightParent));

  // The expected graph diagnostics specify behavior for a later, reviewed contract.
  assert.deepEqual(glassParent.contextualExpectation, [
    { ruleId: 'nested-glass', nodeId: glassParent.nodes[1].id, severity: 'warning' },
  ]);
  assert.deepEqual(lightParent.contextualExpectation, []);
});

for (const { name, predicate } of fixtures.invalidPredicates) {
  test(`rejects invalid predicate: ${name}`, () => {
    const [rule] = ruleset.rules;
    assert.throws(() => validateContract('rules_get_Output', {
      ruleVersion: ruleset.ruleVersion,
      rules: [{ ...rule, when: predicate }],
    }));
  });
}
