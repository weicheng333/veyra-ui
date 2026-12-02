function distinctIds(items, invalid) {
  const ids = new Set(items.map(({ id }) => id))
  if (ids.size !== items.length) invalid('Definition snapshot contains duplicate IDs within a collection')
  return ids
}

function checkPages(pages, invalid) {
  const parents = new Map(pages.map(({ id, parentPageId }) => [id, parentPageId]))
  const finished = new Set()
  for (const { id } of pages) {
    const path = new Set()
    let current = id
    while (current !== undefined && !finished.has(current)) {
      if (path.has(current)) invalid('Page parent links contain a cycle')
      path.add(current)
      current = parents.get(current)
    }
    for (const pageId of path) finished.add(pageId)
  }
}

export function checkSnapshot(input, invalid) {
  const { expectedRevision, snapshot: { product, features, pages } } = input
  const revision = expectedRevision + 1
  if (!Number.isSafeInteger(revision) || product.revision !== revision) {
    invalid('Snapshot revision must advance the expected revision by one')
  }
  const featuresInSnapshot = distinctIds(features, invalid)
  const pagesInSnapshot = distinctIds(pages, invalid)
  for (const entry of [...features, ...pages]) {
    if (entry.productId !== product.id || entry.revision !== revision) {
      invalid('Feature and page product and revision must match the snapshot')
    }
  }
  const platforms = new Set(product.platforms)
  for (const page of pages) {
    if (!page.featureIds.every(featureId => featuresInSnapshot.has(featureId)) ||
        (page.parentPageId !== undefined && !pagesInSnapshot.has(page.parentPageId)) ||
        !platforms.has(page.platform)) {
      invalid('A page references a feature, parent or platform outside its snapshot')
    }
  }
  checkPages(pages, invalid)
}

/** @param {import('node:sqlite').DatabaseSync} db */
export function prepareDefinitionStore(db) {
  const latest = db.prepare(`
    SELECT body, revision FROM e21_definition_snapshots
    WHERE workspace_id = ? AND project_id = ? AND product_id = ?
    ORDER BY revision DESC LIMIT 1
  `)
  const exact = db.prepare(`
    SELECT body FROM e21_definition_snapshots
    WHERE workspace_id = ? AND project_id = ? AND product_id = ? AND revision = ?
  `)
  const insert = db.prepare('INSERT INTO e21_definition_snapshots VALUES (?, ?, ?, ?, ?)')
  const findId = db.prepare(`
    SELECT product_id FROM e21_definition_ids
    WHERE workspace_id = ? AND project_id = ? AND kind = ? AND id = ?
  `)
  const reserveId = db.prepare('INSERT INTO e21_definition_ids VALUES (?, ?, ?, ?, ?)')

  return {
    save(scope, { snapshot, expectedRevision }, fail) {
      const { product, features, pages } = snapshot
      if ((latest.get(...scope, product.id)?.revision ?? 0) !== expectedRevision) {
        fail('conflict', 'Definition revision changed')
      }
      for (const [kind, entries] of [['feature', features], ['page', pages]]) {
        for (const { id } of entries) {
          const existing = findId.get(...scope, kind, id)
          if (!existing) reserveId.run(...scope, kind, id, product.id)
          else if (existing.product_id !== product.id) {
            fail('invalid_input', 'A feature or page ID belongs to another product in this project')
          }
        }
      }
      const body = JSON.stringify(snapshot)
      insert.run(...scope, product.id, product.revision, body)
      return JSON.parse(body)
    },
    get(scope, { productId, revision }, fail) {
      const row = revision === undefined
        ? latest.get(...scope, productId)
        : exact.get(...scope, productId, revision)
      if (!row) fail('not_found', 'Definition snapshot not found')
      return JSON.parse(String(row.body))
    },
  }
}
