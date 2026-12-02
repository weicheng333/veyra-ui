import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { validateOperationInput, validateOperationOutput } from '../contracts.mjs'
import { checkedContract, RightsError, transaction } from '../sources/registry.mjs'

const schema = readFileSync(new URL('../../storage/004-references.sql', import.meta.url), 'utf8')

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]))
  }
  return value
}

export function createReferenceService(db, { projects, rights, resolveTarget, assertAssetUse, now = () => new Date() }) {
  db.exec('PRAGMA foreign_keys = ON')
  transaction(db, () => db.exec(schema))
  const select = db.prepare(`
    SELECT b.*, i.body AS item, i.target FROM e24_bindings b
    JOIN e24_items i ON i.workspace_id=b.workspace_id AND i.item_id=b.item_id AND i.revision=b.item_revision
    WHERE b.workspace_id=? AND b.project_id=? AND b.item_id=? AND (? IS NULL OR b.item_revision=?)
    ORDER BY b.item_revision DESC LIMIT 1
  `)
  const identityLookup = db.prepare(`
    SELECT * FROM e24_bindings WHERE workspace_id=? AND project_id=? AND identity=?
    ORDER BY item_revision DESC LIMIT 1
  `)
  const insertItem = db.prepare('INSERT INTO e24_items VALUES (?, ?, ?, ?, ?)')
  const insertBinding = db.prepare('INSERT INTO e24_bindings VALUES (?, ?, ?, ?, ?, ?, ?)')
  const receiptLookup = db.prepare('SELECT * FROM e24_receipts WHERE workspace_id=? AND project_id=? AND owner_id=? AND key=?')
  const receiptWrite = db.prepare('INSERT INTO e24_receipts VALUES (?, ?, ?, ?, ?, ?, ?)')
  const remove = db.prepare(`
    UPDATE e24_bindings SET body=json_set(body,'$.status','removed','$.revision',json_extract(body,'$.revision')+1)
    WHERE workspace_id=? AND (? IS NULL OR project_id=?) AND json_extract(body,'$.status')<>'removed'
  `)

  function assertUseInTransaction(scope, ref, action) {
    projects.assertProjectAccess(scope)
    checkedContract('Ref', ref)
    const row = select.get(scope.workspaceId, scope.projectId, ref.id, ref.revision, ref.revision)
    if (!row || JSON.parse(String(row.body)).status !== 'active') {
      throw new RightsError('not_found', 'Reference is not bound to this project')
    }
    const item = checkedContract('ReferenceItem', JSON.parse(String(row.item)))
    const target = JSON.parse(String(row.target))
    const authorization = rights.assertUseInTransaction(scope, target, action, Number(row.decision_revision))
    if (item.assetRef) checkAssetUse(scope, item, action)
    return { ...authorization, item, target }
  }

  function checkAssetUse(scope, item, action) {
    if (assertAssetUse?.(scope, {
      sourceId: item.sourceId, assetRef: item.assetRef, assetRevision: item.assetRevision,
    }, action) !== true) throw new RightsError('forbidden', 'Asset use is not currently authorized')
  }

  function replay(scope, row) {
    const ref = { id: row.item_id, revision: row.item_revision }
    const stored = select.get(scope.workspaceId, scope.projectId, ref.id, ref.revision, ref.revision)
    const item = JSON.parse(String(stored.item))
    const replayAction = item.rights.actions.includes('link') ? 'link' : 'inspect'
    return projectItem(assertUseInTransaction(scope, ref, replayAction).item, replayAction)
  }

  function store(scope, input, idempotencyKey) {
    projects.assertProjectAccess(scope, { write: true })
    const args = [scope.workspaceId, scope.projectId]
    const request = JSON.stringify(canonical(input))
    const receiptKey = [...args, scope.ownerId, idempotencyKey]
    const previous = idempotencyKey === undefined ? undefined : receiptLookup.get(...receiptKey)
    if (previous) {
      if (previous.request !== request) throw new RightsError('conflict', 'Idempotency key belongs to another request')
      return replay(scope, previous)
    }
    const resolved = resolveTarget?.(scope, input)
    const target = resolved?.target
    if (!target || target.sourceId !== input.sourceId) throw new RightsError('not_found', 'Verified source target unavailable')
    if (input.assetRef !== undefined) {
      const asset = checkedContract('Asset', resolved.asset)
      if (asset.status !== 'ready' || asset.projectId !== scope.projectId || asset.sourceId !== input.sourceId ||
          asset.id !== input.assetRef || target.assetRef !== input.assetRef || asset.revision !== target.assetRevision) {
        throw new RightsError('not_found', 'Asset does not match the authorized source and project')
      }
    } else if (target.assetRef !== undefined) {
      throw new RightsError('invalid_input', 'Unexpected asset target')
    }

    const identity = JSON.stringify(canonical({ sourceId: input.sourceId, url: input.url, assetRef: input.assetRef }))
    const prior = identityLookup.get(...args, identity)
    if (prior) {
      const row = select.get(...args, prior.item_id, prior.item_revision, prior.item_revision)
      if (row.target === JSON.stringify(canonical(target)) && row.item &&
          JSON.parse(String(row.item)).category === input.category) {
        // Explicit reauthorization needs a new key or changed proof. Exact
        // repeats stay pinned and may never restore revoked access.
        const savedEvidence = JSON.parse(String(row.item)).decision.evidence[0]
        if (savedEvidence.evidenceRef === input.rightsEvidence.evidenceRef &&
            savedEvidence.kind === input.rightsEvidence.kind &&
            JSON.stringify(savedEvidence.declaredUses) === JSON.stringify(input.rightsEvidence.declaredUses)) {
          const item = replay(scope, prior)
          if (idempotencyKey !== undefined) receiptWrite.run(...receiptKey, request, prior.item_id, prior.item_revision)
          return item
        }
      }
    }

    let decision, decisionRevision
    if (resolved.assetDecisionRevision !== undefined) {
      decision = resolved.asset.decision
      decisionRevision = resolved.assetDecisionRevision
      const [original] = decision.evidence
      const requested = input.rightsEvidence
      if (!original || original.evidenceRef !== requested.evidenceRef || original.kind !== requested.kind ||
          JSON.stringify([...original.declaredUses].sort()) !== JSON.stringify([...requested.declaredUses].sort())) {
        throw new RightsError('forbidden', 'Reference evidence must match the imported asset decision')
      }
      const use = decision.rights.actions.includes('link') ? 'link' : 'inspect'
      rights.assertUseInTransaction(scope,target,use,decisionRevision)
    } else {
      const expected = rights.currentDecisionRevisionInTransaction(scope, target)
      const stored = rights.recordDecisionInTransaction(scope, target, input.rightsEvidence, expected)
      decision = stored.decision
      decisionRevision = stored.revision
    }
    const action = decision.rights.actions.includes('link') ? 'link' : 'inspect'
    if (!decision.rights.actions.includes(action)) throw new RightsError('forbidden', 'Use requires link or inspect authorization')
    const id = prior?.item_id ?? randomUUID()
    const revision = Number(prior?.item_revision ?? 0) + 1
    const item = checkedContract('ReferenceItem', {
      id, revision, sourceId: input.sourceId, category: input.category,
      status: 'discovered', retrievedAt: now().toISOString(), decision, rights: decision.rights,
      ...(input.url ? { url: input.url } : {}),
      ...(target.assetRef ? { assetRef: target.assetRef, assetRevision: target.assetRevision, digest: resolved.asset.digest }
        : { externalId: target.externalId, sourceRevision: target.sourceRevision }),
    })
    if (item.assetRef) checkAssetUse(scope, item, action)
    const binding = checkedContract('ProjectReference', {
      id: randomUUID(), revision: 1, status: 'active', projectId: scope.projectId,
      addedBy: scope.ownerId, item: { id, revision },
    })
    insertItem.run(scope.workspaceId, id, revision, JSON.stringify(canonical(target)), JSON.stringify(item))
    insertBinding.run(...args, id, revision, decisionRevision, identity, JSON.stringify(binding))
    if (idempotencyKey !== undefined) receiptWrite.run(...receiptKey, request, id, revision)
    return projectItem(item, action)
  }

  function projectItem(item, action) {
    if (action !== 'link') return item
    const { assetRef, assetRevision, digest, ...visible } = item
    return visible
  }

  return {
    execute(operation, input, scope, { idempotencyKey = undefined } = {}) {
      if (!['reference_store', 'reference_inspect'].includes(operation)) throw new RightsError('invalid_input', 'Unknown reference operation')
      try { validateOperationInput(operation, input) } catch {
        throw new RightsError('invalid_input', 'Reference request does not match the operation contract')
      }
      if (idempotencyKey !== undefined && (typeof idempotencyKey !== 'string' || !idempotencyKey.trim())) {
        throw new RightsError('invalid_input', 'Expected an idempotency key')
      }
      return transaction(db, () => {
        if (operation === 'reference_store') return validateOperationOutput(operation, store(scope, input, idempotencyKey))
        projects.assertProjectAccess(scope)
        const hint = input.revision ?? null
        const row = select.get(scope.workspaceId, scope.projectId, input.id, hint, hint)
        if (!row) throw new RightsError('not_found', 'Reference unavailable')
        const { item } = assertUseInTransaction(scope, { id: input.id, revision: Number(row.item_revision) }, input.action)
        return validateOperationOutput(operation, projectItem(item, input.action))
      }, operation === 'reference_store')
    },
    assertUse(scope, ref, action) {
      return transaction(db, () => assertUseInTransaction(scope, ref, action), false)
    },
    assertUseInTransaction,
    markRemovedInTransaction({ workspaceId, projectId = null }) {
      return remove.run(workspaceId, projectId, projectId).changes
    },
  }
}
