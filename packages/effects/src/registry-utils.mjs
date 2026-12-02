/**
 * Shared Capability Registry utilities:
 * - Transitive dependency closure resolution
 * - Theme parameter contract validation
 * - Composition conflict detection
 * - Behavioral equivalence analysis (never matching by name alone)
 */

export function indexRegistry(registry) {
  const map = new Map()
  for (const cap of registry.capabilities) {
    if (map.has(cap.id)) throw new Error(`Duplicate capability ID in registry: ${cap.id}`)
    map.set(cap.id, cap)
  }
  return map
}

/**
 * Resolves all required capabilities and their transitive dependencies in topological order.
 */
export function resolveCapabilityClosure(registry, requestedIds) {
  const byId = indexRegistry(registry)
  const visited = new Set()
  const visiting = new Set()
  const ordered = []

  function visit(id) {
    if (visited.has(id)) return
    if (visiting.has(id)) throw new Error(`Circular capability dependency detected at: ${id}`)
    const cap = byId.get(id)
    if (!cap) throw new Error(`Unknown shared capability ID: ${id}`)
    visiting.add(id)
    for (const dep of cap.dependencies ?? []) visit(dep)
    visiting.delete(id)
    visited.add(id)
    ordered.push(cap)
  }

  for (const id of requestedIds) visit(id)
  return ordered
}

/**
 * Validates theme parameter overrides against a capability's parameterContract
 * and returns the merged effective configuration.
 */
export function resolveCapabilityParams(capability, overrides = {}) {
  const contract = capability.parameterContract ?? {}
  const merged = {}
  const errors = []

  for (const [key, def] of Object.entries(contract)) {
    merged[key] = def.default
  }

  for (const [key, value] of Object.entries(overrides)) {
    const def = contract[key]
    if (!def) {
      errors.push(`${capability.id}: unknown parameter "${key}"`)
      continue
    }
    const expectedJsType = def.type === 'color' ? 'string' : def.type
    if (typeof value !== expectedJsType) {
      errors.push(`${capability.id}.${key}: expected ${def.type}, got ${typeof value}`)
      continue
    }
    if (def.type === 'number') {
      if (def.min !== undefined && value < def.min) {
        errors.push(`${capability.id}.${key}: ${value} is below min ${def.min}`)
      }
      if (def.max !== undefined && value > def.max) {
        errors.push(`${capability.id}.${key}: ${value} exceeds max ${def.max}`)
      }
    }
    if (def.enum && !def.enum.includes(value)) {
      errors.push(`${capability.id}.${key}: "${value}" not in [${def.enum.join(', ')}]`)
    }
    merged[key] = value
  }

  return { params: merged, errors }
}

/**
 * Checks whether a set of capabilities applied to the same carrier has declared conflicts.
 */
export function detectCapabilityConflicts(registry, capabilityIds) {
  const byId = indexRegistry(registry)
  const active = new Set(capabilityIds)
  const conflicts = []
  const seen = new Set()

  for (const id of capabilityIds) {
    const cap = byId.get(id)
    if (!cap) continue
    for (const constraint of cap.compositionConstraints ?? []) {
      if (!active.has(constraint.conflictWith)) continue
      const pairKey = [id, constraint.conflictWith, constraint.kind].sort().join('|')
      if (seen.has(pairKey)) continue
      seen.add(pairKey)
      conflicts.push({
        pair: [id, constraint.conflictWith],
        kind: constraint.kind,
        condition: constraint.condition,
        note: constraint.note,
      })
    }
  }

  return conflicts
}

/**
 * Evaluates equivalence between an incoming candidate capability from a classification
 * package and existing shared capabilities by category, triggers, motion model and parameters
 * (explicitly NOT by name alone).
 */
export function matchCapabilityCandidates(registry, candidate) {
  const matches = []
  const candidateTriggers = new Set(candidate.triggers ?? [])
  const candidateParams = new Set(candidate.parameterKeys ?? [])

  for (const cap of registry.capabilities) {
    if (cap.category !== candidate.category) continue
    const sharedTriggers = (cap.triggers ?? []).filter(t => candidateTriggers.has(t))
    const triggerOverlap = candidateTriggers.size
      ? sharedTriggers.length / Math.max(candidateTriggers.size, (cap.triggers ?? []).length)
      : 0
    const motionMatch = candidate.motionModel && candidate.motionModel === cap.motionModel ? 1 : 0
    const contractKeys = Object.keys(cap.parameterContract ?? {})
    const sharedParams = contractKeys.filter(k => candidateParams.has(k))
    const paramOverlap = candidateParams.size
      ? sharedParams.length / Math.max(candidateParams.size, contractKeys.length)
      : 0
    const subcategoryMatch = candidate.subcategory &&
      (candidate.subcategory === cap.subcategory.zh || candidate.subcategory === cap.subcategory.en) ? 1 : 0

    const score = Number((subcategoryMatch * 0.3 + triggerOverlap * 0.25 + motionMatch * 0.25 + paramOverlap * 0.2).toFixed(2))
    if (score >= 0.45) {
      const recommendation = score >= 0.75
        ? 'reuse-with-config'
        : score >= 0.55
          ? 'extend-shared-capability'
          : 'manual-equivalence-review'
      matches.push({
        capabilityId: cap.id,
        score,
        recommendation,
        dimensions: { subcategoryMatch: Boolean(subcategoryMatch), motionMatch: Boolean(motionMatch), sharedTriggers, sharedParams },
      })
    }
  }

  return matches.sort((a, b) => b.score - a.score)
}
