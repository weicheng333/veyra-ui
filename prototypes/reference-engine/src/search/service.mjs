import { randomUUID } from 'node:crypto'
import { validateOperationInput, validateOperationOutput } from '../contracts.mjs'
import { RightsError } from '../sources/registry.mjs'
import { rankCandidate, queries } from './ranking.mjs'

const keyOf = scope => JSON.stringify([scope.ownerId, scope.workspaceId, scope.projectId])
const compare = (a,b) => a < b ? -1 : Number(a > b)
const sortRows = (a,b) => b.score - a.score || Number(b.evidence) - Number(a.evidence) || compare(a.key,b.key)
const knownDenials = new Set(['forbidden','not_found','revoked','stale_resource','unauthenticated','conflict'])
const limit = 250
const stableFields = value => JSON.stringify(Object.entries(value).sort(([a],[b]) => compare(a,b)))

export function candidateLocator(item) {
  return item.locator ?? {
    sourceId:item.sourceId, externalId:item.externalId, sourceRevision:item.sourceRevision,
  }
}

function variantKey(request) {
  return JSON.stringify(Object.entries(request).filter(([key]) => key !== 'cursor').sort(([a],[b]) => compare(a,b)))
}
function operationInput(operation, input) {
  try { return validateOperationInput(operation, input) }
  catch { throw new RightsError('invalid_input', 'Search request does not match the operation contract') }
}

export function createReferenceSearch({ sources, state, permitUse, loadPage, queue, cache, now, pageSize = 10 }) {
  const queriesInFlight = new Map()
  const cursors = new Map()
  const refs = new Map()
  const ttl = 60_000
  function retain(map, value) {
    for (const [id, row] of map) if (row.expires <= now()) map.delete(id)
    while (map.size >= 500) map.delete(map.keys().next().value)
    const id = randomUUID()
    map.set(id,{ ...value, expires:now()+ttl })
    return id
  }

  function current(scope, entry, source, candidate, action) {
    if (!candidate.actions?.includes(action)) return false
    if (candidate.sourceId !== undefined && candidate.sourceId !== entry.sourceId) return false
    try {
      return stableFields(state(scope, entry.sourceId, false)) === stableFields(source) &&
        permitUse(scope,entry,candidate,action) &&
        (!entry.connector.authorizeCandidate || entry.connector.authorizeCandidate(scope,candidate,action) === true)
    } catch (error) {
      if (knownDenials.has(error.code)) return false
      throw error
    }
  }

  async function collect(scope, entry, query) {
    const source = state(scope,entry.sourceId,true)
    const key = {source:{...source,connectorVersion:entry.version}, operation:'reference_search',
      platform:query.platform, query}
    const cacheable = Boolean(entry.metadataVersion && entry.connector.authorizeCandidate &&
      entry.connector.manifest.rightsCapabilities.includes('cache'))
    if (cacheable) {
      const stored = cache.get(scope,key)
      if (stored) return stored.value
    }

    const idempotencyKey = randomUUID()
    const ticket = queue.submit(scope,{source,idempotencyKey,operation:'reference_search',payload:query})
    const assigned = queue.claim('search:'+idempotencyKey,ticket.jobId)
    if (!assigned) {
      queue.cancel(scope,ticket.jobId)
      throw new RightsError('rate_limited','Source has no available lease')
    }
    const {lease} = assigned
    const heartbeat = setInterval(() => {
      try { queue.renew(lease) }
      catch { clearInterval(heartbeat) }
    }, 10_000)
    heartbeat.unref()
    let result
    try {
      result = await entry.connector.search(scope,query)
    } catch (error) {
      queue.fail(lease,{
        code: ['rate_limited','forbidden','not_found','revoked','unauthenticated','stale_resource'].includes(error.code)
          ? error.code : 'source_unavailable',
        message:'Source query failed',retryable:error.retryable === true,requestId:scope.requestId,
      },{retryAfterMs:Number.isSafeInteger(error.retryAfterMs) && error.retryAfterMs > 0 ? error.retryAfterMs : 0})
      // A fresh search performs retries under the same per-source throttle, with fresh grants.
      queue.cancel(scope,ticket.jobId)
      throw error
    } finally {
      clearInterval(heartbeat)
    }
    const items = (result.items ?? []).slice(0,limit).filter(item => current(scope,entry,source,item,query.requiredAction))
    const completed = queue.complete(lease,{ count:items.length })
    if (completed.status !== 'succeeded') throw new RightsError('forbidden','Search lost authorization')
    const batch = {items,source,gaps:result.gaps?.length ? ['Connector reported incomplete coverage'] : []}
    if (result.nextCursor) batch.gaps.push('Connector has more candidates than this retrieval window')
    if (cacheable && items.length && items.every(item => current(scope,entry,source,item,'cache'))) {
      cache.put(scope,key,JSON.parse(JSON.stringify(batch)),{ttlMs:ttl})
    }
    return batch
  }

  async function querySource(scope,entry,variants,context,record) {
    const results = []
    for (const query of variants) {
      let batch
      try { batch = await collect(scope,entry,query) }
      catch (error) {
        record.gaps.push(entry.sourceId + ': ' + (error.code ?? 'source_unavailable'))
        break
      }
      if (batch.gaps.length) record.gaps.push(entry.sourceId + ': incomplete coverage')
      for (const candidate of batch.items) {
        if (!current(scope,entry,batch.source,candidate,query.requiredAction)) continue
        const rank = rankCandidate(candidate,query,context)
        if (!rank) { record.excluded++; continue }
        const locator = candidateLocator(candidate)
        const version = candidate.version ?? candidate.sourceRevision
        if (!version || !locator || !candidate.title) continue
        const key = JSON.stringify([entry.sourceId,locator,version])
        results.push({ ...rank,key,candidate,entry,source:batch.source,locator,
          dedupe:candidate.contentVersion ? JSON.stringify([candidate.contentVersion]) : key })
      }
      if (results.some(row => row.exact === 1)) break
    }
    return results
  }

  async function refresh(scope,row,action) {
    if (!current(scope,row.entry,row.source,row.candidate,action)) return false
    try {
      const { connector } = row.entry
      const live = await (connector.revalidate
        ? connector.revalidate(scope,row.locator,action)
        : connector.inspect(scope,row.locator,action))
      return Boolean(live) && stableFields(candidateLocator(live)) === stableFields(row.locator) &&
        current(scope,row.entry,row.source,live,action)
    } catch (error) {
      if (knownDenials.has(error.code) || ['rate_limited','source_unavailable'].includes(error.code)) return false
      throw error
    }
  }

  function response(scope, request, rows, record, offset) {
    const items = []
    let next = offset
    while (next < rows.length && items.length < pageSize) {
      const alternatives = rows[next++]
      const approved = alternatives.filter(row => current(scope,row.entry,row.source,row.candidate,request.requiredAction))
      const [row] = approved
      if (!row) { record.gaps.push('Authorization changed'); continue }
      const id = 'discovery:' + retain(refs,{ scope:keyOf(scope), row, action:request.requiredAction, alternatives:approved })
      const scores = Object.entries(row.dimensions).map(([name,score]) => name + '=' + score.toFixed(2)).join(', ')
      items.push({ref:{id,revision:1},score:row.score,reason:`${row.candidate.title} · ${scores} · ${approved.length} authorized provenance record(s)`})
    }
    const gaps = [...new Set(record.gaps)].sort()
    if (!items.length && !gaps.length) gaps.push('No authorized candidate matched this task and platform')
    const nextCursor = next < rows.length ? retain(cursors,{
      scope:keyOf(scope), key:variantKey(request), rows, record, next,
    }) : undefined
    return validateOperationOutput('reference_search',{items,gaps,...(nextCursor ? {nextCursor} : {})})
  }

  return {
    async search(scope,input) {
      const request = operationInput('reference_search',input)
      const recordKey = variantKey(request)
      if (request.cursor) {
        const previous = cursors.get(request.cursor)
        if (!previous || previous.expires <= now() || previous.scope !== keyOf(scope) || previous.key !== recordKey) {
          throw new RightsError('not_found','Search cursor expired or unavailable')
        }
        // Recheck live grants before exposing the next page, preserving its snapshot order.
        const rows = await Promise.all(previous.rows.slice(previous.next).map(async group =>
          (await Promise.all(group.map(async row => await refresh(scope,row,request.requiredAction) ? row : null))).filter(Boolean)))
        const gaps = [...previous.record.gaps]
        if (rows.some(group => !group.length)) gaps.push('Authorization changed or a source is unavailable')
        return response(scope,request,rows,{...previous.record,gaps},0)
      }

      const context = loadPage(scope,request.pageId) ?? {}
      if (context.platform && context.platform !== request.platform) throw new RightsError('invalid_input','Page platform does not match search request')
      const variants = queries(request,context)
      const identity = JSON.stringify([keyOf(scope),recordKey])
      let work = queriesInFlight.get(identity)
      if (!work) {
        const record = {gaps:[],excluded:0}
        work = (async () => {
          const ids = [...new Set(request.sources ?? sources.keys())].sort()
          const settled = await Promise.all(ids.map(async id => {
            const entry = sources.get(id)
            if (!entry) { record.gaps.push(id + ': unavailable'); return [] }
            try { return await querySource(scope,entry,variants,context,record) }
            catch (error) { record.gaps.push(id + ': ' + (error.code ?? 'source_unavailable')); return [] }
          }))
          const unique = new Map()
          for (const row of settled.flat().sort(sortRows)) if (!unique.has(row.key)) unique.set(row.key,row)
          const groups = new Map()
          for (const row of unique.values()) {
            if (!groups.has(row.dedupe)) groups.set(row.dedupe,[])
            groups.get(row.dedupe).push(row)
          }
          if (record.excluded) record.gaps.push(`Filtered ${record.excluded} results for task, platform or constraints`)
          return {rows:[...groups.values()],record}
        })()
        queriesInFlight.set(identity,work)
      }
      try {
        const {rows,record} = await work
        const checked = await Promise.all(rows.map(async group =>
          (await Promise.all(group.map(async row => row.entry.connector.authorizeCandidate ||
            await refresh(scope,row,request.requiredAction) ? row : null))).filter(Boolean)))
        return response(scope,request,checked,{...record,gaps:[...record.gaps]},0)
      } finally {
        if (queriesInFlight.get(identity) === work) queriesInFlight.delete(identity)
      }
    },
    async inspect(scope,input) {
      const request = operationInput('reference_inspect',input)
      const item = refs.get(request.id.slice('discovery:'.length))
      if (!item || item.scope !== keyOf(scope) || item.expires <= now() ||
          (request.revision !== undefined && request.revision !== 1) ||
          !await refresh(scope,item.row,request.action)) throw new RightsError('not_found','Discovery reference expired or unavailable')
      const { candidate,entry,locator } = item.row
      const checkedAt = new Date(now()).toISOString()
      const rights = { actions:[request.action], basis:'Live source and project authorization', checkedAt }
      return validateOperationOutput('reference_inspect',{
        id:request.id,revision:1,status:'discovered', sourceId:entry.sourceId,
        category:'design-reference',retrievedAt:checkedAt,rights,
        decision:{evidence:[],verifiedBy:'reference-engine',checkedAt,rights},
        ...(candidate.url && current(scope,entry,item.row.source,candidate,'link') ? {url:candidate.url} : {}),
        ...(locator.assetRef && request.action !== 'link' ? {assetRef:locator.assetRef,assetRevision:locator.assetRevision} : {}),
        ...(candidate.externalId ? {externalId:candidate.externalId} : {}),
        sourceRevision:String(candidate.version ?? candidate.sourceRevision),
      })
    },
  }
}
