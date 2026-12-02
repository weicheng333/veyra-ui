import assert from 'node:assert/strict'
import {test} from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import {createMcpSession,tools} from '../interfaces/mcp/server.mjs'
import {fixture,importImage,realPng} from './assets/fixture.mjs'

async function connect(engine,scope,deliveryModes) {
  const session=createMcpSession({engine,scope,deliveryModes,theme:undefined})
  await session({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18'}})
  await session({jsonrpc:'2.0',method:'notifications/initialized'})
  return (method,params)=>session({jsonrpc:'2.0',id:2,method,params})
}
test('MCP advertises 20 standalone schemas and hides local Owner actions',()=>{
  const ajv=new Ajv2020({strict:false})
  addFormats(ajv)
  assert.equal(tools.length,20)
  for(const item of tools) {
    for(const schema of [item.inputSchema,item.outputSchema]) {
      assert.doesNotMatch(JSON.stringify(schema),/urn:veyrui:/)
      assert.equal(typeof ajv.compile(schema),'function')
    }
    assert.doesNotMatch(item.name,/approve|withdraw|set_current|delete/)
  }
})

test('real Engine over MCP delivers inline and one-use resource bytes, with scope and revocation checks',async t=>{
  const {engine,scope,other}=fixture(t)
  const asset=await engine.execute('asset_import',importImage(),scope)
  const call=await connect(engine,scope,['inline','resource'])
  const limited=await connect(engine,scope,[])
  const otherClient=await connect(engine,other,['resource'])
  const input={assetRef:asset.id,revision:asset.revision,accepted:['inline']}
  const inline=await call('tools/call',{name:'asset_get',arguments:input})
  assert.deepEqual(Buffer.from(inline.result.content[0].data,'base64'),realPng)
  assert.equal(JSON.parse((await limited('tools/call',{name:'asset_get',arguments:input})).result.content[0].text).code,'delivery_unsupported')
  const request={name:'asset_get',arguments:{...input,accepted:['resource']}}
  const resource=await call('tools/call',request)
  const uri=resource.result.structuredContent.uri
  assert.equal((await otherClient('resources/read',{uri})).error.data.code,'asset_unavailable')
  const read=await call('resources/read',{uri})
  assert.deepEqual(Buffer.from(read.result.contents[0].blob,'base64'),realPng)
  assert.ok(read.result._meta.receipt)
  assert.equal((await call('resources/read',{uri})).error.data.code,'asset_unavailable')
  const next=(await call('tools/call',request)).result.structuredContent.uri
  engine.grantSource(scope,'upload',false,1)
  assert.equal((await call('resources/read',{uri:next})).error.data.code,'revoked')
})
