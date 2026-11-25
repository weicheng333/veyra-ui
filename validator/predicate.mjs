/**
 * Evaluate a Predicate already checked against the registry, using only the
 * named scalar projections. The derived context is never read from a node.
 */
import { isDeepStrictEqual } from 'node:util'

function readValue(path, node, parent) {
  switch (path) {
    case 'id': return node.id
    case 'parentId': return node.parentId
    case 'role': return node.role
    case 'material': return node.material
    case 'component.id': return node.component?.id
    case 'component.revision': return node.component?.revision
    case 'state': return node.state
    case 'themeVersion': return node.themeVersion
    case 'adapter': return node.adapter
    case 'mountContext': return node.mountContext
    case 'parent.material': return parent?.material
    case 'parent.resolution': return parent?.resolution
    default: throw new Error(`Unvalidated predicate path: ${path}`)
  }
}

export function matchesPredicate(predicate, node, parent) {
  if (predicate.all) return predicate.all.every(child => matchesPredicate(child, node, parent))
  if (predicate.any) return predicate.any.some(child => matchesPredicate(child, node, parent))

  const value = readValue(predicate.path, node, parent)
  switch (predicate.op) {
    case 'exists': return value !== undefined
    case 'eq': return isDeepStrictEqual(value, predicate.value)
    case 'in': return predicate.value.some(candidate => isDeepStrictEqual(value, candidate))
    default: throw new Error(`Unvalidated predicate operation: ${predicate.op}`)
  }
}

export function readsParentContext(predicate) {
  if (predicate.all) return predicate.all.some(readsParentContext)
  if (predicate.any) return predicate.any.some(readsParentContext)
  return predicate.path === 'parent.resolution' || predicate.path === 'parent.material'
}
