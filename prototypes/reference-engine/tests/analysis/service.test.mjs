import assert from 'node:assert/strict'
import { test } from 'node:test'
import { all,evidence,fixture,importImage } from '../assets/fixture.mjs'

const ref=item=>({id:item.id,revision:item.revision})
const key='source-v1'
const design={
  version:key,viewport:{width:800,height:600},
  nodes:[
    {id:'root',type:'FRAME',layout:{mode:'VERTICAL'},bounds:{x:0,y:0,width:800,height:600}},
    {id:'label',parentId:'root',type:'TEXT',text:'Assets'},
    {id:'action',parentId:'root',type:'INSTANCE',componentId:'cta',interactions:[{trigger:'click',targetId:'label'},{trigger:'click',targetId:'hidden'}]},
  ],
}
const submitDesign=()=>({origin:{sourceId:'upload',declaredMime:'application/json',upload:Buffer.from(JSON.stringify(design)).toString('base64')},rightsEvidence:evidence(all)})
async function storeAsset(engine,scope,payload=importImage()) {
  const asset=await engine.execute('asset_import',payload,scope)
  const item=engine.execute('reference_store',{sourceId:asset.sourceId,assetRef:asset.id,category:'design',rightsEvidence:payload.rightsEvidence},scope)
  return {asset,item:ref(item)}
}

test('observes actual PNG dimensions and region boundaries, accepts only localized receipt-backed host proposals',async t=>{
  const {engine,scope,other}=fixture(t)
  const {asset,item}=await storeAsset(engine,scope)
  const base=await engine.execute('reference_extract',{item,mode:'structure'},scope)
  assert.equal(base.method,'png-observation-v1')
  assert.ok(base.viewport.width>100 && base.viewport.height>100)
  assert.ok(base.findings.every(f=>f.origin==='observed'))
  assert.ok(base.findings.some(f=>f.kind==='image-boundary' && f.locator.startsWith('pixel:0,0,')))
  assert.match(base.limitations[0],/breakpoint/)
  const delivery=engine.execute('asset_get',{assetRef:asset.id,revision:1,accepted:['inline']},scope)
  const supplied={item,mode:'visual',deliveryReceipt:delivery.receipt,hostFindings:[{
    kind:'button-role',value:'may open a menu',origin:'observed',locator:'pixel:0,0,20,20',author:'claimed',
  }]}
  const report=await engine.execute('reference_extract',supplied,scope)
  assert.equal(report.findings.at(-1).origin,'inferred')
  assert.match(report.findings.at(-1).author,/^host:/)
  await assert.rejects(engine.execute('reference_extract',supplied,other),{code:'not_found'})
  await assert.rejects(engine.execute('reference_extract',{...supplied,hostFindings:[{...supplied.hostFindings[0],locator:'pixel:90000,0,10,10'}]},scope),{code:'validation_failed'})
  const second=await storeAsset(engine,scope)
  await assert.rejects(engine.execute('reference_extract',{...supplied,item:second.item},scope),{code:'asset_unavailable'})
  const sameAssetNewRevision=engine.execute('reference_store',{
    sourceId:asset.sourceId,assetRef:asset.id,category:'another-use',rightsEvidence:evidence(all),
  },scope)
  assert.equal(sameAssetNewRevision.revision,item.revision+1)
  await assert.rejects(engine.execute('reference_extract',{...supplied,item:ref(sameAssetNewRevision)},scope),{code:'validation_failed'})
  engine.grantSource(scope,'upload',false,1)
  assert.throws(()=>engine.readAnalysis(scope,ref(report)),{code:'revoked'})
})

test('maps ordered structured fields and existing prototype edges; stable repeats and revision CAS preserve history',async t=>{
  const {engine,scope,other}=fixture(t)
  const {item}=await storeAsset(engine,scope,submitDesign())
  const input={item,mode:'structure'}
  const [one,two]=await Promise.all([1,2].map(()=>engine.execute('reference_extract',input,scope,{idempotencyKey:'structure'})))
  assert.deepEqual(one,two)
  assert.equal(one.findings.find(f=>f.kind==='text').locator,'node:label')
  assert.equal(one.findings.filter(f=>f.kind==='prototype-link').length,1)
  assert.equal(one.findings.find(f=>f.locator==='node:action' && f.kind==='node').value.order,2)
  const reviewed=engine.reviewAnalysis(scope,ref(one))
  assert.equal(reviewed.status,'reviewed')
  assert.equal(reviewed.revision,2)
  assert.equal(engine.readAnalysis(scope,ref(one)).status,'draft')
  assert.throws(()=>engine.reviewAnalysis(scope,ref(one)),{code:'conflict'})
  assert.throws(()=>engine.readAnalysis(other,ref(one)),{code:'not_found'})
})

test('metadata-only links produce limitations, authorized node replay is pinned, unavailable input never invents structure',async t=>{
  let inputData=null
  const ports={
    resolveTarget:(_scope,input)=>({target:{sourceId:input.sourceId,externalId:'node-set',sourceRevision:key}}),
    loadDesignStructure:async()=>inputData,
  }
  const {engine,scope}=fixture(t,ports)
  const stored=engine.execute('reference_store',{sourceId:'external',url:'https://example.invalid/design',category:'design',rightsEvidence:evidence(all)},scope)
  const item=ref(stored)
  const basic=await engine.execute('reference_extract',{item,mode:'structure'},scope)
  assert.equal(basic.method,'metadata-only')
  assert.deepEqual(basic.findings,[])
  assert.match(basic.limitations[0],/No authorized/)
  inputData={...design,version:'mismatch'}
  await assert.rejects(engine.execute('reference_extract',{item,mode:'structure'},scope),{code:'stale_resource'})
  inputData=design
  const analyzed=await engine.execute('reference_extract',{item,mode:'structure'},scope)
  assert.equal(analyzed.id,basic.id)
  assert.equal(analyzed.revision,2)
  inputData={...design,viewport:{width:375,height:700}}
  const narrow=await engine.execute('reference_extract',{item,mode:'structure'},scope)
  const comparison=engine.compareAnalysisViewports(scope,ref(analyzed),ref(narrow))
  assert.deepEqual(comparison.matches,['node:root','node:label','node:action'])
  assert.equal(comparison.second.viewport.width,375)
  assert.match(comparison.limitations[0],/unverified/)
  await assert.rejects(engine.execute('reference_extract',{item,mode:'visual',deliveryReceipt:'fake',hostFindings:[{
    kind:'label',value:'fake',origin:'observed',locator:'document',author:'fixture',
  }]},scope),{code:'validation_failed'})
})

test('link-only snapshots cannot produce an analysis; expired delivery receipts cannot justify new visual findings',async t=>{
  let now=Date.now()
  const {engine,scope}=fixture(t,{now:()=>now,
    resolveTarget:(_scope,input)=>({target:{sourceId:input.sourceId,externalId:'link',sourceRevision:'link-v1'}}),
  })
  const link=engine.execute('reference_store',{sourceId:'external',url:'https://example.invalid/link',category:'link',rightsEvidence:evidence(['link'])},scope)
  await assert.rejects(engine.execute('reference_extract',{item:ref(link),mode:'structure'},scope),{code:'forbidden'})
  const {asset,item}=await storeAsset(engine,scope)
  const delivery=engine.execute('asset_get',{assetRef:asset.id,revision:1,accepted:['inline']},scope)
  now+=300001
  await assert.rejects(engine.execute('reference_extract',{item,mode:'visual',deliveryReceipt:delivery.receipt,hostFindings:[{
    kind:'label',value:'estimate',origin:'inferred',locator:'pixel:0,0,20,20',author:'host',
  }]},scope),{code:'asset_unavailable'})
})

test('approved loopback routes import, issue/redeem a resource and extract with the redeemed receipt',async t=>{
  const {once}=await import('node:events')
  const {createLoopbackServer}=await import('../../src/api/http.mjs')
  const {engine,scope}=fixture(t)
  const token='phase-four-local-test-bearer-00000000'
  const {server,listen}=createLoopbackServer(engine,token)
  listen();await once(server,'listening')
  t.after(()=>new Promise(resolve=>server.close(resolve)))
  const base=`http://127.0.0.1:${server.address().port}/v1/workspaces/${scope.workspaceId}/projects/${scope.projectId}`
  async function post(path,body) {
    const response=await fetch(base+path,{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(body)})
    const data=await response.json()
    assert.equal(response.status,200,JSON.stringify(data))
    return data
  }
  const asset=await post('/assets',importImage())
  const item=await post('/references',{assetRef:asset.id,sourceId:asset.sourceId,category:'image',rightsEvidence:evidence(all)})
  const resource=await post('/assets/'+asset.id+'/deliveries',{revision:1,accepted:['resource']})
  const delivery=await post('/asset-deliveries/'+encodeURIComponent(resource.uri)+'/redeem',{})
  const analysis=await post('/layout-extractions',{item:ref(item),mode:'visual',deliveryReceipt:delivery.receipt,hostFindings:[{
    kind:'layout-proposal',value:'Possible menu placement',origin:'inferred',locator:'pixel:0,0,30,30',author:'local-host',
  }]})
  assert.equal(analysis.findings.at(-1).origin,'inferred')
  assert.equal(analysis.item.id,item.id)
})
