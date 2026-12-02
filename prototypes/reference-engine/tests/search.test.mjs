import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { openLocalEngine } from '../src/api/local.mjs'
import { validateOperationOutput } from '../src/contracts.mjs'

const labels = JSON.parse(readFileSync(new URL('./fixtures/search-labels.json',import.meta.url),'utf8'))
const manifest = {
  provider:'labeled-fixture', supportedActions:['search','inspect'], authentication:'fixture', scopes:[],
  resourceTypes:['design'], rateLimits:{policy:'fixture'}, supportedFormats:[], rightsCapabilities:['link','inspect','cache'],
}
const request = row => ({pageId:row.id,task:row.task,platform:'web',requiredAction:'inspect',domain:row.domain})

function setup(t, mode = 'normal') {
  const dir = mkdtempSync(join(tmpdir(),'veyrui-search-'))
  let clock = Date.now()
  const calls = {}
  const stamps = { primary:'one', alternate:'one', outage:'one' }
  function make(sourceId) {
    const rows = labels.map(row => ({
      sourceId, externalId:row.id, sourceRevision:'1', contentVersion:row.id+'-v1', title:row.label,
      platform:'web', description:row.domain, structure:[row.id], interactions:[row.task],
      constraints:['account scope'], provenance:{ evidenceRef:'synthetic-'+sourceId },
      actions:['link','inspect','cache'], url:'https://example.invalid/'+row.id,
    }))
    if (sourceId === 'primary') {
      for(let i=0;i<12;i++) rows.push({...rows[0],externalId:'minor-'+i,contentVersion:'minor-'+i,title:'Playback example '+i,interactions:[]})
      rows.push({...rows[0],externalId:'mobile',contentVersion:'mobile',platform:'mobile'})
      rows.push({...rows[0],externalId:'link-only',contentVersion:'link-only',actions:['link']})
    }
    const connector = {
      manifest,
      authorizeCandidate(_scope,candidate,use) {return stamps[sourceId] !== 'revoked' && candidate.actions.includes(use)},
      async search(_scope,_query) {
        calls[sourceId]=(calls[sourceId]??0)+1
        if(sourceId==='outage' && stamps.outage==='one') {
          throw Object.assign(new Error('Synthetic limit'),{code:'rate_limited',retryable:true,retryAfterMs:1000})
        }
        if(mode==='expansion' && _query.stage==='exact') return {items:[],gaps:[]}
        return {items:rows,gaps:[]}
      },
      async inspect(scope,locator,use) {
        const candidate = rows.find(row => row.externalId === locator.externalId && row.sourceRevision === locator.sourceRevision)
        if(!candidate || !connector.authorizeCandidate(scope,candidate,use)) throw Object.assign(new Error('No grant'),{code:'not_found'})
        return candidate
      },
    }
    return {sourceId,connector,version:'fixture-1',metadataVersion:()=>stamps[sourceId]}
  }
  const connectors=['primary','alternate','outage'].map(make)
  const engine=openLocalEngine(join(dir,'db.sqlite'),{
    ownerId:'fixture-owner',searchConnectors:connectors,authorizeConnector:()=>true,authorizeUse:()=>true,now:()=>clock,
  })
  t.after(()=>{engine.close();rmSync(dir,{force:true,recursive:true})})
  const workspace=engine.execute('workspace_create',{name:'Fixtures'})
  const workspaceId=workspace.id
  const project=()=>engine.execute('project_create',{workspaceId,name:'Search'}).id
  const scope={workspaceId,projectId:project()}
  const other={workspaceId,projectId:project()}
  for(const {sourceId} of connectors) {
    engine.registerSource(scope,{id:sourceId,channel:'api',manifest})
    engine.setSourceStatus(scope,sourceId,'enabled',1)
    engine.grantSource(scope,sourceId,true,0)
  }
  const search=(input,selection=scope)=>engine.execute('reference_search',input,selection)
  return { engine,scope,other,calls,stamps,search,advance:ms=>{clock+=ms} }
}

test('six human-labeled page tasks rank different expected references above related alternatives',async t=>{
  const {search}=setup(t)
  let hits=0
  for(const row of labels) {
    const result=await search({...request(row),sources:['primary','alternate']})
    validateOperationOutput('reference_search', result)
    hits+=Number(result.items[0]?.reason.startsWith(row.label+' ·'))
    assert.match(result.items[0].reason,/function=1\.00.*platform=1\.00.*2 authorized provenance/)
    assert.ok(result.items.every(item=>item.score<=1))
  }
  assert.equal(hits,labels.length)
  t.diagnostic(`Manual labels top-1: ${hits}/${labels.length}, hit rate ${hits/labels.length}`)
})

test('uses exact before expansion, retaining approved weights, platform and business constraints',async t=>{
  const {engine,scope,search,calls}=setup(t,'expansion')
  engine.execute('definitions_save',{expectedRevision:0,snapshot:{
    product:{id:'product',revision:1,status:'draft',brief:'music',domain:'music',platforms:['web'],roles:[],goals:[],constraints:['account scope']},
    features:[{id:'f',productId:'product',revision:1,name:'Playback',userTask:'Playback controls',status:'proposed',acceptance:[]}],
    pages:[{id:'player',productId:'product',revision:1,role:'player',platform:'web',status:'draft',featureIds:['f'],tasks:[]}],
  }},scope)
  const input={...request(labels[0]),sources:['primary'],visual:'glass'}
  const result=await search(input)
  assert.equal(calls.primary,2)
  assert.match(result.items[0].reason,/Playback controls.*function=1\.00/)
  await assert.rejects(search({...input,platform:'mobile'}),{code:'invalid_input'})
})

test('warm and concurrent queries use scoped cache; stable page cursor, revocation and expiry are enforced',async t=>{
  const {engine,scope,other,search,calls,stamps,advance}=setup(t)
  const input={...request(labels[0]),sources:['primary']}
  const started=performance.now()
  const [first,repeat]=await Promise.all([search(input),search(input)])
  const cold=performance.now()-started
  assert.equal(calls.primary,1)
  const hotStarted=performance.now()
  await search(input)
  const hot=performance.now()-hotStarted
  assert.equal(calls.primary,1)
  assert.deepEqual(first.items.map(i=>i.reason),repeat.items.map(i=>i.reason))
  assert.ok(first.nextCursor)
  const next=await search({...input,cursor:first.nextCursor})
  assert.ok(next.items.length)
  assert.ok(next.items.every(item=>!first.items.some(p=>p.reason===item.reason)))
  await assert.rejects(search({...input,cursor:first.nextCursor},other),{code:'not_found'})
  assert.ok(!(await search(input,other)).items.length)
  const ref=first.items[0].ref
  await assert.rejects(engine.execute('reference_inspect',{...ref,action:'inspect'},other),{code:'not_found'})
  assert.equal((await engine.execute('reference_inspect',{...ref,action:'inspect'},scope)).id,ref.id)
  stamps.primary='two'
  await search(input)
  assert.equal(calls.primary,2)
  engine.grantSource(scope,'primary',false,1)
  await assert.rejects(engine.execute('reference_inspect',{...ref,action:'inspect'},scope),{code:'not_found'})
  assert.ok(!(await search(input)).items.length)
  advance(61_000)
  await assert.rejects(search({...input,cursor:first.nextCursor}),{code:'not_found'})
  t.diagnostic(`Replay cache cold ${cold.toFixed(2)} ms, hot ${hot.toFixed(2)} ms (one sample each)`)
})

test('one source outage returns other results and retry-after throttles subsequent calls',async t=>{
  const {search,calls,advance,stamps}=setup(t)
  const input={...request(labels[0]),sources:['primary','outage']}
  const first=await search(input)
  assert.ok(first.items.length)
  assert.ok(first.gaps.includes('outage: rate_limited'))
  assert.equal(calls.outage,1)
  await search(input)
  assert.equal(calls.outage,1)
  advance(1100)
  stamps.outage='two'
  const restored=await search(input)
  assert.equal(calls.outage,2)
  assert.ok(restored.gaps.every(gap=>!gap.includes('outage')))
})

test('HTTP and the local command use the same search schema, with scoped transient inspection', async t => {
  const { once } = await import('node:events')
  const { createLoopbackServer } = await import('../src/api/http.mjs')
  const { localCommand } = await import('../src/cli/main.mjs')
  const { engine, scope, other } = setup(t)
  const token = 'search-local-test-token-00000000000000'
  const { server, listen } = createLoopbackServer(engine, token)
  listen()
  await once(server,'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  const base = 'http://127.0.0.1:' + server.address().port
  const path = selection => `/v1/workspaces/${selection.workspaceId}/projects/${selection.projectId}`
  const input = {...request(labels[0]),sources:['primary']}
  const response = await fetch(base + path(scope) + '/search',{
    method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(input),
  })
  assert.equal(response.status,200)
  const actual = await response.json()
  const direct = await localCommand(engine,'reference_search',{ input,scope })
  assert.deepEqual(actual.items.map(item=>item.reason),direct.items.map(item=>item.reason))
  const inspect = selection => fetch(base + path(selection) + '/references/' +
    encodeURIComponent(actual.items[0].ref.id) + '?action=inspect&revision=1',{headers:{authorization:'Bearer '+token}})
  assert.equal((await inspect(other)).status,404)
  assert.equal((await inspect(scope)).status,200)
})

test('records cold and hot replay benchmark for the fixed six-page dataset', async t => {
  const { search, stamps, calls } = setup(t)
  const cold=[], hot=[]
  for(let i=0;i<12;i++) {
    stamps.primary='benchmark-'+i
    const query={...request(labels[i%labels.length]),sources:['primary']}
    let start=performance.now()
    const miss=await search(query)
    cold.push(performance.now()-start)
    start=performance.now()
    const hit=await search(query)
    hot.push(performance.now()-start)
    assert.equal(miss.gaps.length,hit.gaps.length)
    assert.ok(hit.items.length)
  }
  assert.equal(calls.primary,12)
  const percent=(values,f)=>[...values].sort((a,b)=>a-b)[Math.ceil(values.length*f)-1].toFixed(2)
  t.diagnostic(`Replay n=12 each, cold p50/p95 ${percent(cold,.5)}/${percent(cold,.95)} ms, hot p50/p95 ${percent(hot,.5)}/${percent(hot,.95)} ms, maxRSS ${process.resourceUsage().maxRSS} KiB, errors=0`)
})
