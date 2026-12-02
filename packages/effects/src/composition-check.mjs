/**
 * Runtime/static composition & nesting validator for shared capabilities + material tiers.
 * Complements the existing D11 proposal-2 validator with motion/effect conflict checking:
 * - Same-node ::after pseudo-element collisions (scan-light, laser-glow, pointer-glow)
 * - Parent-child magnetic motion stacking
 * - Glass-in-glass + concurrent lighting noise
 */
import { detectCapabilityConflicts } from './registry-utils.mjs'

export function validateCapabilityComposition(registry, nodes) {
  const byId = new Map(nodes.map(node => [node.id, node]))
  const diagnostics = []

  for (const node of nodes) {
    const caps = node.capabilities ?? []

    // 1. Same-node capability conflicts from registry
    for (const conflict of detectCapabilityConflicts(registry, caps)) {
      diagnostics.push({
        nodeId: node.id,
        ruleId: 'comp-same-node-capability-conflict',
        severity: conflict.kind === 'pseudo-element' ? 'error' : 'warning',
        kind: conflict.kind,
        capabilities: conflict.pair,
        message: conflict.note,
      })
    }

    // 2. Parent-child nested magnetic stacking & double-glass checks
    let cursor = node.parentId ? byId.get(node.parentId) : undefined
    const seen = new Set([node.id])
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id)
      const parentCaps = cursor.capabilities ?? []

      if (
        caps.includes('interaction-motion.physics.magnetic') &&
        parentCaps.includes('interaction-motion.physics.magnetic')
      ) {
        diagnostics.push({
          nodeId: node.id,
          parentId: cursor.id,
          ruleId: 'comp-nested-magnetic',
          severity: 'error',
          kind: 'transform-competition',
          capabilities: ['interaction-motion.physics.magnetic'],
          message: `Node "${node.id}" nests magnetic pull inside magnetic ancestor "${cursor.id}".`,
        })
      }

      if (node.material === 'glass' && cursor.material === 'glass') {
        diagnostics.push({
          nodeId: node.id,
          parentId: cursor.id,
          ruleId: 'comp-nested-glass',
          severity: 'warning',
          kind: 'visual-noise',
          message: `Full glass node "${node.id}" is nested inside full glass ancestor "${cursor.id}". Use quiet solid surface inside.`,
        })
      }

      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined
    }

    // 3. Pointer glow on non-teleported overflow container
    if (
      caps.includes('interaction-motion.lighting.pointer-glow') &&
      node.hostsInlinePopper === true
    ) {
      diagnostics.push({
        nodeId: node.id,
        ruleId: 'comp-pointer-glow-popper-clipping',
        severity: 'warning',
        kind: 'clipping',
        capabilities: ['interaction-motion.lighting.pointer-glow'],
        message: `Node "${node.id}" combines Pointer Glow (overflow: hidden) with an inline non-teleported popper.`,
      })
    }
  }

  return {
    valid: diagnostics.every(item => item.severity !== 'error'),
    diagnostics,
  }
}
