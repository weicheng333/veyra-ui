import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createFigmaConnector } from '../src/connectors/figma/index.mjs'
import { createUploadConnector } from '../src/connectors/upload/index.mjs'

const scope = { ownerId: 'o', workspaceId:'w', projectId:'p' }
const query = { platform:'web', requiredAction:'inspect' }
const grant = { ...scope, fileKey:'authorizedFile', nodeId:'11:22', platform:'web', actions:['inspect','link'], status:'active' }

test('Figma scopes its real API request and pins the returned node and version', async () => {
  const requests = []
  const figma = createFigmaConnector({
    sourceId:'figma', resolveGrants: () => [grant], resolveCredential: () => ({kind:'oauth', token:'fixture-token'}),
    fetchImpl: async (url, options) => {
      requests.push(url)
      assert.equal(options.headers.authorization,'Bearer fixture-token')
      assert.equal(url.hostname,'api.figma.com')
      assert.equal(url.pathname,'/v1/files/authorizedFile/nodes')
      assert.equal(url.searchParams.get('ids'),'11:22')
      return Response.json({version:'77', nodes:{
        '11:22':{document:{id:'11:22',type:'COMPONENT',name:'Authorized player'},components:{'11:22':{description:'playback controls'}}},
        '99:00':{document:{id:'99:00',name:'Secret node'}},
      }})
    },
  })
  const {items} = await figma.search(scope,query)
  assert.equal(items.length,1)
  assert.equal(items[0].title,'Authorized player')
  assert.equal(items[0].version,'77')
  assert.equal(items[0].description,'playback controls')
  assert.deepEqual(items[0].actions,['link','inspect'])
  assert.deepEqual((await figma.search({...scope,projectId:'other'},query)).items,[])
  assert.deepEqual((await figma.search(scope,{...query,requiredAction:'sendToHost'})).items,[])
  await assert.rejects(figma.inspect(scope,{...items[0].locator,nodeId:'99:00'}),{code:'not_found'})
  assert.equal((await figma.inspect(scope,items[0].locator)).version,'77')
  assert.equal(requests.length,2)
  assert.equal(requests[1].searchParams.get('version'),'77')
})

test('Figma link-only never calls the API and revoked or expired grants cannot be reused', async () => {
  let active = {...grant,actions:['link'],version:'77'}
  const figma = createFigmaConnector({
    sourceId:'f', resolveGrants:() => [active], resolveCredential:() => assert.fail('used credential for link only'),
    fetchImpl: async () => assert.fail('network request for link only'),
  })
  const {items:[item]} = await figma.search(scope,{...query,requiredAction:'link'})
  assert.deepEqual(item.actions,['link'])
  active = {...active,expiresAt:'2000-01-01'}
  await assert.rejects(figma.inspect(scope,item.locator,'link'),{code:'not_found'})
})

test('Figma distinguishes authentication, deletion, throttling, absent nodes and revoked in-flight grant', async () => {
  let active = grant
  let answer
  const figma = createFigmaConnector({
    sourceId:'f', resolveGrants:() => [active], resolveCredential:() => ({kind:'pat',token:'fixture'}),
    fetchImpl: async () => answer(),
  })
  const locator = {sourceId:'f', fileKey:grant.fileKey,nodeId:grant.nodeId,version:'77'}
  for (const [status,code] of [[401,'unauthenticated'],[403,'forbidden'],[404,'not_found'],[503,'source_unavailable']]) {
    answer = () => new Response('',{status})
    await assert.rejects(figma.inspect(scope,locator),{code})
  }
  answer = () => new Response('',{status:429,headers:{'Retry-After':'2'}})
  await assert.rejects(figma.search(scope,query),{code:'rate_limited',retryAfterMs:2000})
  answer = () => Response.json({nodes:{[grant.nodeId]:null}})
  await assert.rejects(figma.inspect(scope,locator),{code:'not_found'})
  answer = () => { active = {...active,status:'revoked'}; return Response.json({version:'77',nodes:{[grant.nodeId]:{document:{id:grant.nodeId}}}}) }
  await assert.rejects(figma.inspect(scope,locator),{code:'revoked'})
})

test('upload searches scoped catalog metadata and checks current asset action and version', async () => {
  const timestamp='2025-01-01T00:00:00Z'
  const asset = {
    id:'asset-1', revision:2, status:'ready', projectId:'p', sourceId:'upload', kind:'image',
    mime:'image/png', sizeBytes:1, digest:'fixture-hash', createdAt:timestamp,
    decision:{evidence:[], verifiedBy:'fixture', checkedAt:timestamp, rights:{checkedAt:timestamp,basis:'fixture',actions:['inspect','link']}},
  }
  let allowed = true
  const upload = createUploadConnector({
    sourceId:'upload', listAssets:() => [{...scope,asset,title:'Trading view',platform:'web'}],
    assertAssetUse:() => allowed,
  })
  const {items:[item]}=await upload.search(scope,query)
  assert.equal(item.title,'Trading view')
  assert.equal(item.version,'2')
  assert.equal(await upload.inspect(scope,item.locator).then(x=>x.title),item.title)
  assert.deepEqual((await upload.search({...scope,projectId:'other'},query)).items,[])
  await assert.rejects(upload.inspect(scope,{...item.locator,assetRevision:1}),{code:'not_found'})
  await assert.rejects(upload.inspect(scope,{...item.locator,path:'/tmp/secret'}),{code:'not_found'})
  allowed = false
  assert.deepEqual((await upload.search(scope,query)).items,[])
})

test('Figma requires matching pinned version and separates inspection from caching', async () => {
  let active = {...grant,actions:['inspect'],version:'77'}
  let responseVersion = '77'
  let calls = 0
  const figma = createFigmaConnector({
    sourceId:'f', resolveGrants:() => [active], resolveCredential:() => ({kind:'pat',token:'fixture'}),
    fetchImpl: async () => {
      calls++
      return Response.json({version:responseVersion,nodes:{[grant.nodeId]:{document:{id:grant.nodeId}}}})
    },
  })
  const {items:[item]} = await figma.search(scope,query)
  assert.equal(item.url,undefined)
  assert.deepEqual(item.actions,['inspect'])
  assert.deepEqual((await figma.search(scope,{...query,requiredAction:'cache'})).items,[])
  assert.equal(calls,1)
  active = {...active,actions:['cache','inspect']}
  assert.equal((await figma.inspect(scope,item.locator,'cache')).actions.includes('cache'),true)
  responseVersion = '78'
  await assert.rejects(figma.inspect(scope,item.locator,'inspect'),{code:'stale_resource'})
  active = {...active,actions:['cache']}
  await assert.rejects(figma.inspect(scope,item.locator,'cache'),{code:'forbidden'})
  assert.equal(calls,3)
})
