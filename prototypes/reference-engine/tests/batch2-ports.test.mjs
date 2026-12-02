import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { openScopedCache } from '../src/cache/scoped-cache.mjs'
import { openJobQueue } from '../src/jobs/queue.mjs'
import { createProjectService, ProjectServiceError } from '../src/projects/lifecycle.mjs'
import { createRightsService } from '../src/rights/decision.mjs'
import { RightsError } from '../src/sources/registry.mjs'

const connector = {
  provider: 'synthetic-provider',
  supportedActions: ['inspect'],
  authentication: 'synthetic-credential',
  scopes: [],
  resourceTypes: ['fixture'],
  rateLimits: { policy: 'unknown' },
  supportedFormats: [],
  rightsCapabilities: ['inspect', 'cache'],
}

test('the local ports can gate commits and cache hits on project state and current scoped rights', t => {
  const dir = mkdtempSync(join(tmpdir(), 'veyrui-batch2-'))
  const filename = join(dir, 'prototype.sqlite')
  const db = new DatabaseSync(filename)
  const owner = { ownerId: 'local-owner' }
  const projects = createProjectService(db)
  const workspace = projects.execute('workspace_create', { name: 'Demo workspace' }, owner)
  const project = projects.execute('project_create', { workspaceId: workspace.id, name: 'Demo project' }, owner)
  const scope = { ...owner, workspaceId: workspace.id, projectId: project.id }
  const target = { sourceId: 'fixture-source', externalId: 'design', sourceRevision: 'ref-1' }

  const rights = createRightsService(db, {
    authorizeScope(candidate, mode) {
      if (!candidate.projectId) return candidate.ownerId === owner.ownerId && candidate.workspaceId === workspace.id
      try {
        return Boolean(projects.assertProjectAccess(candidate, { write: mode !== 'read' }))
      } catch (error) {
        if (error instanceof ProjectServiceError) return false
        throw error
      }
    },
    authorizeConnector: () => true,
    authorizeUse: () => true,
    resolveEvidence: () => ({ actions: ['inspect', 'cache'], basis: 'Synthetic accepted evidence' }),
  })

  rights.registry.register(scope, { id: target.sourceId, channel: 'api', manifest: connector })
  rights.registry.setStatus(scope, target.sourceId, 'enabled', 1)
  rights.registry.setProjectAccess(scope, target.sourceId, true, 0)
  const evidence = {
    kind: 'license', evidenceRef: 'fixture-license', declaredUses: ['inspect', 'cache'], statement: 'Synthetic',
  }
  rights.recordDecision(scope, target, evidence, 0)
  const { authorizationRevision } = rights.assertUse(scope, target, 'inspect')
  const source = {
    sourceId: target.sourceId, sourceRevision: target.sourceRevision, authorizationVersion: authorizationRevision,
  }

  // Exercise the ports in one local fixture. Production session and connector wiring belong to later tasks.
  function authorize({ action, scope: caller, source: selected, context }) {
    try {
      const cacheAction = action.startsWith('cache-')
      const write = ['submit', 'claim', 'complete', 'cache-write'].includes(action)
      projects.assertProjectAccess(caller, { write })
      const externalId = cacheAction ? context.query.externalId : context.externalId
      const current = rights.assertUse(caller, { sourceId: selected.sourceId, sourceRevision: selected.sourceRevision, externalId },
        cacheAction ? 'cache' : 'inspect')
      return current.authorizationRevision === selected.authorizationVersion
    } catch (error) {
      if (error instanceof ProjectServiceError || error instanceof RightsError) return false
      throw error
    }
  }

  const queue = openJobQueue(filename, { authorize })
  const cache = openScopedCache(filename, { authorize })
  t.after(() => {
    cache.close()
    queue.close()
    db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const payload = { externalId: target.externalId }
  const input = { source, operation: 'reference_inspect', idempotencyKey: 'inspect-1', payload }
  const key = { source: { ...source, connectorVersion: 'test' }, operation: 'reference_inspect', platform: 'web', query: payload }

  cache.put(scope, key, { description: 'Synthetic design' }, { ttlMs: 60_000 })
  assert.deepEqual(cache.get(scope, key).value, { description: 'Synthetic design' })
  queue.submit(scope, input)
  const first = queue.claim('worker-1')
  projects.execute('workspace_archive', { id: workspace.id, expectedRevision: 1 }, owner)
  assert.equal(queue.complete(first.lease, { description: 'Discard this result' }).error.code, 'forbidden')

  projects.execute('workspace_restore', { id: workspace.id, expectedRevision: 2 }, owner)
  queue.submit(scope, { ...input, idempotencyKey: 'inspect-2' })
  const second = queue.claim('worker-2')
  rights.revokeDecision(scope, target, 1)
  assert.throws(() => cache.get(scope, key), { code: 'forbidden' })
  assert.equal(queue.complete(second.lease, { description: 'Discard this too' }).error.code, 'forbidden')
  assert.throws(() => queue.get(scope, second.job.jobId), { code: 'not_found' })
})
