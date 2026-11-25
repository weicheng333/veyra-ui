const root = Object.freeze({ resolution: 'root' })
const detached = Object.freeze({ resolution: 'detached' })
const unknown = Object.freeze({ resolution: 'unknown' })

export function inspectGraph(nodes) {
  const index = new Map()
  const duplicates = new Set()
  for (const node of nodes) {
    if (index.has(node.id)) duplicates.add(node.id)
    else index.set(node.id, node)
  }

  const issues = []
  const unusable = new Set(duplicates)
  for (const id of duplicates) issues.push({ id, code: 'duplicate-node-id' })
  for (const node of index.values()) {
    if (!duplicates.has(node.id) && node.parentId !== undefined && !index.has(node.parentId)) {
      issues.push({ id: node.id, code: 'missing-parent' })
      unusable.add(node.id)
    }
  }

  const resolved = new Set(unusable)
  for (const id of index.keys()) {
    const path = new Map()
    let cursor = id
    while (cursor !== undefined && !resolved.has(cursor) && !path.has(cursor)) {
      path.set(cursor, path.size)
      cursor = index.get(cursor).parentId
    }

    const cycleStart = path.get(cursor)
    const blocked = cycleStart !== undefined || unusable.has(cursor)
    for (const [childId, position] of path) {
      if (cycleStart !== undefined && position >= cycleStart) issues.push({ id: childId, code: 'parent-cycle' })
      if (blocked) unusable.add(childId)
      resolved.add(childId)
    }
  }
  return { index, duplicates, unusable, issues }
}

export function createParentResolver(index, materials) {
  const resolved = new Map()
  return function resolveParent(node) {
    const path = []
    let cursor = node
    let context

    while (context === undefined) {
      if (resolved.has(cursor.id)) {
        context = resolved.get(cursor.id)
        break
      }
      path.push(cursor.id)

      if (cursor.mountContext === 'body') context = detached
      else if (cursor.mountContext !== 'inline') context = unknown
      else if (cursor.parentId === undefined) context = root
      else {
        const parent = index.get(cursor.parentId)
        if (parent.role === 'layout' && parent.material === 'flat') cursor = parent
        else if (materials.has(parent.material)) context = { resolution: 'known', material: parent.material }
        else context = unknown
      }
    }

    for (const id of path) resolved.set(id, context)
    return context
  }
}
