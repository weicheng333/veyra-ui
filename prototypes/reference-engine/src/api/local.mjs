import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { validateContract } from '../contracts.mjs'
import { createProjectService, ProjectServiceError } from '../projects/lifecycle.mjs'
import { createRightsService } from '../rights/decision.mjs'
import { createReferenceService } from '../references/store.mjs'
import { createOwnerConfirmation } from '../owner/confirm.mjs'
import { createOwnerManager, localOwnerId } from '../cli/manage.mjs'
import { openJobQueue } from '../jobs/queue.mjs'
import { openScopedCache } from '../cache/scoped-cache.mjs'
import { candidateLocator, createReferenceSearch } from '../search/service.mjs'
import { createAssetService } from '../assets/service.mjs'
import { createAnalysisService } from '../analysis/service.mjs'
import { createPackService } from '../packs/service.mjs'
import { createBlueprintService } from '../blueprints/service.mjs'
import { createSpecService,specOperations } from '../specs/service.mjs'
import { themeOperations } from '../specs/theme.mjs'
import { createBlueprintLifecycle,ownerBlueprintOperations } from '../blueprints/lifecycle.mjs'

const lifecycle = new Set([
  'workspace_create', 'workspace_get', 'workspace_list', 'workspace_archive', 'workspace_restore',
  'project_create', 'project_get', 'project_list', 'project_archive', 'definitions_save', 'definitions_get',
])
/** @param {unknown} [_request] */
const denied = (_request, ..._details) => false

export function businessError(error, requestId = randomUUID()) {
  try {
    return validateContract('Error', {
      code: error.code, message: error.message, retryable: error.retryable === true, requestId,
    })
  } catch {
    throw error
  }
}

export function openLocalEngine(filename, {
  ownerId = localOwnerId(), provePresence = undefined, resolveOwner = localOwnerId,
  authorizeConnector = denied, authorizeUse = denied, resolveEvidence = () => null,
  resolveTarget = (_scope, _input) => null, assertAssetUse = denied, now = Date.now,
  searchConnectors = [],
  fetchAsset = undefined, hostId = ownerId, loadDesignStructure = undefined, validator = undefined, theme = undefined,
} = {}) {
  if (!ownerId || filename === ':memory:') throw new TypeError('A local Owner and persistent database are required')
  const db = new DatabaseSync(filename)
  let queue
  let cache
  let assets
  try {
    db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON')
    const confirmations = createOwnerConfirmation(db,{now})
    const projects = createProjectService(db, { consumeConfirmation: confirmations.consumeConfirmation })
    const manager = createOwnerManager(db, projects, confirmations, { provePresence, resolveOwner })
    const workspace = db.prepare('SELECT status FROM e21_workspaces WHERE id=? AND owner_id=?')
    const rights = createRightsService(db, {
      authorizeScope(scope, mode) {
        if (scope.ownerId !== ownerId) return false
        if (scope.projectId) return Boolean(projects.assertProjectAccess(scope, { write: mode !== 'read' }))
        const row = workspace.get(scope.workspaceId, ownerId)
        return row?.status === 'active' || (mode === 'read' && row?.status === 'archived')
      },
      authorizeConnector, authorizeUse, resolveEvidence, now: () => new Date(now()),
    })
    assets = createAssetService(db,{projects,rights,fetchAsset,now})
    const references = createReferenceService(db, {
      projects,rights,
      resolveTarget: (scope,input) => (input.assetRef && assets.resolveBindingInTransaction(scope,input.assetRef)) || resolveTarget(scope,input),
      assertAssetUse: (scope,locator,action) => assets.assertUseInTransaction(scope,locator,action) ?? assertAssetUse(scope,locator,action),
      now: () => new Date(now()),
    })
    const analysis = createAnalysisService(db,{projects,references,assets,loadDesignStructure})
    const packs = createPackService(db,{projects,references,analysis,now})
    const blueprints=createBlueprintService(db,{projects,packs,analysis,now})
    const specs=createSpecService(db,{projects,blueprints,validator,now})
    const blueprintLifecycle=createBlueprintLifecycle(db,{projects,blueprints,confirmations,now,provePresence,resolveOwner})
    function scopeOf(scope = {}) {
      return { ownerId, hostId, workspaceId: scope.workspaceId, projectId: scope.projectId, requestId: scope.requestId ?? randomUUID() }
    }
    const sources = new Map()
    for (const entry of searchConnectors) {
      validateContract('ConnectorManifest', entry.connector.manifest)
      if (!entry.sourceId || sources.has(entry.sourceId) || typeof entry.version !== 'string' ||
          !entry.connector.manifest.supportedActions.includes('search')) throw new TypeError('Invalid configured discovery source')
      sources.set(entry.sourceId, entry)
    }
    function searchState(scope, sourceId, write) {
      projects.assertProjectAccess(scope, { write })
      const entry = sources.get(sourceId)
      const { source, grantRevision } = rights.registry.authorizeAction(scope, sourceId, 'search')
      if (!entry || entry.connector.manifest.provider !== source.provider) {
        throw new ProjectServiceError('forbidden','Source provider does not match configuration',scope.requestId)
      }
      const stamp = entry.metadataVersion ? entry.metadataVersion(scope) : null
      if (entry.metadataVersion && (typeof stamp !== 'string' || !stamp)) {
        throw new ProjectServiceError('forbidden','Missing current metadata authorization',scope.requestId)
      }
      return { sourceId, sourceRevision:String(source.revision), authorizationVersion: JSON.stringify([grantRevision,entry.version,stamp]) }
    }
    function permit({ action, scope, source, operation, context }) {
      if (scope.ownerId !== ownerId) return false
      try {
        if (operation === 'reference_search') {
          const entry = sources.get(source.sourceId)
          if (action.startsWith('cache-') && (!entry?.metadataVersion ||
              !entry.connector.manifest.rightsCapabilities.includes('cache'))) return false
          const state = searchState(scope, source.sourceId, !['read','cancel'].includes(action))
          return source.sourceRevision === state.sourceRevision && source.authorizationVersion === state.authorizationVersion
        }
        if (operation !== 'reference_inspect') return false
        projects.assertProjectAccess(scope, { write: !['read', 'cancel'].includes(action) })
        const input = action.startsWith('cache-') ? context.query : context
        const ref = { id: input.id, revision: input.revision }
        const current = references.assertUse(scope, ref, input.action)
        if (action.startsWith('cache-')) references.assertUse(scope, ref, 'cache')
        return current.target.sourceId === source.sourceId &&
          String(current.target.sourceRevision ?? current.target.assetRevision) === source.sourceRevision &&
          current.authorizationRevision === source.authorizationVersion
      } catch (error) {
        if (['not_found', 'forbidden', 'conflict', 'revoked', 'stale_resource'].includes(error.code)) return false
        throw error
      }
    }
    queue = openJobQueue(filename, { authorize: permit, now })
    cache = openScopedCache(filename, { authorize: permit, now })
    const pageLookup = db.prepare(`
      SELECT product_id FROM e21_definition_ids
      WHERE workspace_id=? AND project_id=? AND kind='page' AND id=?`)
    const search = createReferenceSearch({
      sources, state:searchState, queue, cache, now,
      permitUse: (scope,entry,candidate,action) => entry.connector.manifest.rightsCapabilities.includes(action) &&
        authorizeUse({scope,source:{id:entry.sourceId,provider:entry.connector.manifest.provider},locator:candidateLocator(candidate),action}) === true,
      loadPage(scope,pageId) {
        projects.assertProjectAccess(scope,{write:true})
        const owner = pageLookup.get(scope.workspaceId,scope.projectId,pageId)
        if (!owner) return {}
        const snapshot = projects.execute('definitions_get',{productId:owner.product_id},scope)
        const page = snapshot.pages.find(item => item.id === pageId)
        if (!page) throw new ProjectServiceError('not_found','Page is no longer in the current snapshot',scope.requestId)
        return {
          role:page.role, platform:page.platform, domain:snapshot.product.domain,
          constraints:snapshot.product.constraints,
          features:snapshot.features.filter(feature => page.featureIds.includes(feature.id)).map(feature => feature.name),
        }
      },
    })
    db.exec(readFileSync(new URL('../../storage/006-local-engine.sql', import.meta.url), 'utf8'))
    const pending = db.prepare(`
      SELECT ci.* FROM e21_cleanup_intents ci JOIN e21_workspaces w ON w.id=ci.workspace_id
      WHERE w.owner_id=? ORDER BY ci.workspace_id,ci.project_id`)
    const cancel = db.prepare(`
      UPDATE engine_jobs SET status='cancelled',worker_id=NULL,lease_token=NULL,lease_until=NULL,
        payload='null',result=NULL,error=NULL
      WHERE owner_id=? AND workspace_id=? AND (? IS NULL OR project_id=?)`)
    const purge = db.prepare(`
      DELETE FROM engine_scoped_cache WHERE owner_id=? AND workspace_id=? AND (? IS NULL OR project_id=?)`)
    const finish = db.prepare('DELETE FROM e21_cleanup_intents WHERE workspace_id=? AND project_id=? AND target_revision=?')
    const retire = db.prepare("UPDATE e21_projects SET status='deleted',revision=revision+1 WHERE workspace_id=? AND status<>'deleted'")

    function recover() {
      db.exec('BEGIN IMMEDIATE')
      try {
        const cleaned = []
        for (const row of pending.all(ownerId)) {
          const workspaceId = String(row.workspace_id)
          const projectId = row.project_id ? String(row.project_id) : null
          const removed = references.markRemovedInTransaction({ workspaceId, projectId })
          assets.purgeInTransaction(workspaceId,projectId)
          const jobs = cancel.run(ownerId, workspaceId, projectId, projectId).changes
          const caches = purge.run(ownerId, workspaceId, projectId, projectId).changes
          if (projectId === null) retire.run(workspaceId)
          finish.run(workspaceId, String(row.project_id), row.target_revision)
          cleaned.push({ workspaceId, projectId, references: removed, jobs, caches })
        }
        db.exec('COMMIT')
        for(const scope of cleaned) assets.clearTemporary(scope.workspaceId,scope.projectId)
        return cleaned
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    }

    function execute(operation, input, selection = {}, options = {}) {
      const scope = scopeOf(selection)
      if (lifecycle.has(operation)) return projects.execute(operation, input, scope, options)
      if (['asset_import','asset_inspect','asset_get','asset_redeem'].includes(operation)) return assets.execute(operation,input,scope,options)
      if (operation === 'reference_extract') return analysis.extract(scope,input,options)
      if (specOperations.has(operation)) return specs.execute(operation,input,scope,options)
      if (operation === 'composition_validate') return specs.validate(input)
      if (themeOperations.has(operation)) {
        if (!theme) throw new ProjectServiceError('unsupported_version','No trusted theme release configured',scope.requestId)
        return theme(operation,input)
      }
      if (['reference_pack','pack_page_update','pack_get'].includes(operation)) return packs.execute(operation,input,scope,options)
      if (['blueprint_generate','blueprint_validate','blueprint_get','blueprint_list'].includes(operation)) {
        if(operation==='blueprint_list') blueprintLifecycle.reconcile(ownerId)
        return blueprints.execute(operation,input,scope,options)
      }
      if (operation === 'reference_search') {
        projects.assertProjectAccess(scope,{write:true})
        return search.search(scope,input)
      }
      if (operation === 'reference_inspect' && typeof input?.id === 'string' && input.id.startsWith('discovery:')) return search.inspect(scope,input)
      if (operation === 'reference_store' || operation === 'reference_inspect') return references.execute(operation, input, scope, options)
      if (operation === 'job_get') return queue.get(scope, input.jobId)
      if (operation === 'job_cancel') return queue.cancel(scope, input.jobId)
      throw new ProjectServiceError('invalid_input', 'Unknown or locally restricted operation', scope.requestId)
    }

    function jobInput(selection, input) {
      const scope = scopeOf(selection)
      const item = references.execute('reference_inspect', input, scope)
      const current = references.assertUse(scope, { id: item.id, revision: item.revision }, input.action)
      const source = {
        sourceId: current.target.sourceId,
        sourceRevision: String(current.target.sourceRevision ?? current.target.assetRevision),
        authorizationVersion: current.authorizationRevision,
      }
      return { scope, source, payload: { ...input, revision: current.item.revision }, operation: 'reference_inspect' }
    }

    return {
      execute,
      async manage(operation,input,options,selection = {}) {
        if(ownerBlueprintOperations.has(operation)) return blueprintLifecycle.manage(operation,input,scopeOf(selection),options)
        const result=await manager.execute(operation,input,{ownerId},options)
        blueprintLifecycle.reconcile(ownerId)
        return result
      },
      recover,
      transitionAsset(selection,id,status) {
        const result=assets.transition(scopeOf(selection),id,status)
        blueprintLifecycle.reconcile(ownerId)
        return result
      },
      readAnalysis: (selection,ref) => analysis.read(scopeOf(selection),ref),
      reviewAnalysis: (selection,ref) => analysis.review(scopeOf(selection),ref),
      compareAnalysisViewports: (selection,first,second) => analysis.compareViewports(scopeOf(selection),first,second),
      // Trusted server configuration and worker methods. Transport adapters use execute only.
      registerSource: (selection, config) => rights.registry.register(scopeOf(selection), config),
      setSourceStatus(selection, ...args) {
        const result=rights.registry.setStatus(scopeOf(selection), args[0], args[1], args[2])
        blueprintLifecycle.reconcile(ownerId)
        return result
      },
      grantSource(selection, ...args) {
        const result=rights.registry.setProjectAccess(scopeOf(selection), args[0], args[1], args[2])
        blueprintLifecycle.reconcile(ownerId)
        return result
      },
      revokeDecision(selection, target, revision) {
        const result=rights.revokeDecision(scopeOf(selection), target, revision)
        blueprintLifecycle.reconcile(ownerId)
        return result
      },
      submitInspection(selection, input, idempotencyKey) {
        const { scope, ...request } = jobInput(selection, input)
        return queue.submit(scope, { ...request, idempotencyKey })
      },
      claim: workerId => queue.claim(workerId),
      finishInspection({ lease }) {
        const job = queue.readLease(lease)
        let result
        try {
          result = references.execute('reference_inspect', job.payload, job.scope)
        } catch (error) {
          return queue.fail(lease, businessError(error))
        }
        return queue.complete(lease, result)
      },
      inspectCached(selection, input, platform) {
        const { scope, source, operation, payload } = jobInput(selection, input)
        const key = { source: { ...source, connectorVersion: 'local-inspection-v1' }, operation, platform, query: payload }
        const previous = cache.get(scope, key)
        if (previous) return { hit: true, item: previous.value }
        const item = references.execute(operation, payload, scope)
        cache.put(scope, key, item, { ttlMs: 60_000 })
        return { hit: false, item }
      },
      close() { assets.close(); cache.close(); queue.close(); db.close() },
    }
  } catch (error) {
    assets?.close()
    cache?.close()
    queue?.close()
    db.close()
    throw error
  }
}
