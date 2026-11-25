import { validateContract } from '../scripts/shared-contracts.mjs'
import { build, metadata, profile, ruleData, sha256 } from './assets.mjs'
import { createParentResolver, inspectGraph } from './graph.mjs'
import { matchesPredicate, readsParentContext } from './predicate.mjs'

const materials = new Set(profile.materials)
const adapters = new Set(profile.adapters)
const components = new Map(metadata.components.map(entry => [entry.component.id, entry]))

const problems = {
  'duplicate-node-id': ['节点 ID 重复。', '为每个节点使用唯一的 ID。'],
  'missing-parent': ['parentId 指向图中不存在的节点。', '补全父节点，或确认当前节点是根。'],
  'parent-cycle': ['节点属于循环父链。', '修改 parentId，使父链可到达根节点。'],
  'theme-version': ['节点主题版本与请求不一致。', '按请求中的主题版本重新映射节点。'],
  'unsupported-adapter': ['当前主题未实现该适配器。', '使用该主题版本支持的适配器。'],
  'component-version': ['当前主题未找到该组件版本。', '使用已知的组件 ID 和修订号，或省略布局原语的组件引用。'],
  'component-adapter': ['该组件版本缺少所选适配器的实现映射。', '选择该组件支持的适配器。'],
}

export class CompositionValidationError extends Error {
  constructor(code, message, cause) {
    super(message, { cause })
    this.name = 'CompositionValidationError'
    this.code = code
  }
}

export function assertCompositionRules(ruleset) {
  try {
    validateContract('rules_get_Output', ruleset)
  } catch (cause) {
    const invalidPath = cause.issues?.some(issue =>
      issue.keyword === 'enum' && issue.instancePath.endsWith('/path'))
    throw new CompositionValidationError(invalidPath ? 'invalid_rule_path' : 'invalid_input', cause.message, cause)
  }

  const ids = new Set()
  for (const rule of ruleset.rules) {
    if (ids.has(rule.id)) throw new CompositionValidationError('invalid_input', `Duplicate rule ID: ${rule.id}`)
    ids.add(rule.id)
  }
  return ruleset
}

const ruleRegistry = new Map(ruleData.map(data => {
  const ruleset = assertCompositionRules(data)
  const published = ruleset.rules.filter(rule => rule.status === 'published').map(rule => ({
    ...rule,
    needsParent: readsParentContext(rule.when) || readsParentContext(rule.assert),
  }))
  if (published.some(rule => rule.themeVersion !== profile.themeVersion)) {
    throw new Error(`Ruleset ${ruleset.ruleVersion} belongs to another theme version`)
  }
  return [ruleset.ruleVersion, { ruleset, published }]
}))

if (metadata.theme.themeVersion !== profile.themeVersion ||
    metadata.theme.ruleVersion !== profile.activeRuleVersion ||
    !ruleRegistry.has(profile.activeRuleVersion) ||
    build.themeVersion !== profile.themeVersion ||
    build.activeRuleVersion !== profile.activeRuleVersion ||
    build.ruleVersions.join() !== [...ruleRegistry.keys()].join()) {
  throw new Error('Composition validator build, profile, metadata and rulesets disagree')
}

if (build.sha256 !== sha256 || !build.validatorVersion.endsWith(`+build.${sha256}`)) {
  throw new CompositionValidationError('unsupported_version', 'Composition validator build fingerprint does not match its manifest')
}

export const validatorVersion = build.validatorVersion

function findRules(themeVersion, ruleVersion) {
  const entry = ruleRegistry.get(ruleVersion)
  if (themeVersion !== profile.themeVersion || !entry) {
    throw new CompositionValidationError('unsupported_version', `Unsupported composition version: ${themeVersion} / ${ruleVersion}`)
  }
  return entry
}

export function getCompositionRules(themeVersion, ruleVersion = profile.activeRuleVersion) {
  return structuredClone(findRules(themeVersion, ruleVersion).ruleset)
}

function problem(nodeId, ruleId) {
  const [reason, remedy] = problems[ruleId]
  return { ruleId, nodeId, severity: 'error', reason, remedy }
}

function mappingProblems(node, themeVersion, ruleVersion) {
  const result = []
  if (node.themeVersion !== themeVersion) result.push(problem(node.id, 'theme-version'))
  if (!adapters.has(node.adapter)) result.push(problem(node.id, 'unsupported-adapter'))
  if (node.component) {
    const entry = components.get(node.component.id)
    const component = entry?.component
    // The proposal-1 fixture accepts existing selector evidence for draft controls.
    const historicalAdapter = ruleVersion === 'proposal-1' &&
      entry?.sourceStatus === 'draft' && Object.hasOwn(entry.adapterEvidence, node.adapter)
    if (!component || component.revision !== node.component.revision) {
      result.push(problem(node.id, 'component-version'))
    } else if (adapters.has(node.adapter) && !historicalAdapter && !component.adapters.includes(node.adapter)) {
      result.push(problem(node.id, 'component-adapter'))
    }
  }
  return result
}

function compare(left, right) {
  return left < right ? -1 : Number(left > right)
}

export function validateComposition(input) {
  try {
    validateContract('composition_validate_Input', input)
  } catch (cause) {
    throw new CompositionValidationError('invalid_input', cause.message, cause)
  }

  const { themeVersion, ruleVersion, nodes } = input
  const { published } = findRules(themeVersion, ruleVersion)
  const { index, duplicates, unusable, issues } = inspectGraph(nodes)
  const resolveParent = createParentResolver(index, materials)
  const diagnostics = issues.map(({ id, code }) => problem(id, code))

  for (const node of index.values()) {
    if (duplicates.has(node.id)) continue
    diagnostics.push(...mappingProblems(node, themeVersion, ruleVersion))
    if (node.themeVersion !== themeVersion) continue

    const blocked = unusable.has(node.id)
    const parent = ruleVersion === 'proposal-2' && !blocked ? resolveParent(node) : undefined
    const nodeDiagnostics = []
    for (const rule of published) {
      if (blocked && (rule.needsParent || rule.id === 'nested-glass-context')) continue
      if (matchesPredicate(rule.when, node, parent) && !matchesPredicate(rule.assert, node, parent)) {
        const { id: ruleId, severity, reason, remedy } = rule
        nodeDiagnostics.push({ ruleId, nodeId: node.id, severity, reason, remedy })
      }
    }
    const specificMountReview = ruleVersion === 'proposal-2' &&
      nodeDiagnostics.some(item => item.ruleId === 'element-plus-overlay-mount-context')
    diagnostics.push(...nodeDiagnostics.filter(item => !specificMountReview || item.ruleId !== 'nested-glass-context'))
  }

  const unique = Array.from(new Map(diagnostics.map(item => [JSON.stringify([item.nodeId, item.ruleId]), item])).values())
  unique.sort((a, b) => compare(a.nodeId, b.nodeId) || compare(a.ruleId, b.ruleId))
  return validateContract('composition_validate_Output', {
    validatorVersion,
    valid: unique.every(item => item.severity !== 'error'),
    diagnostics: unique,
  })
}
