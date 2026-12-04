import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {test} from 'node:test'
import {loadValidatorRelease} from '../prototypes/reference-engine/src/specs/validator.mjs'
import {setup,proposal,ref} from '../prototypes/reference-engine/tests/phase5/fixture.mjs'

const theme=new URL('../packages/theme-flat-glass/',import.meta.url)
const path=name=>fileURLToPath(new URL(name,theme))
// Read the released versions instead of pinning them: a version bump must not
// turn this contract test red.
const themeVersion=JSON.parse(readFileSync(fileURLToPath(new URL('../../validator/theme-profile.json',theme)),'utf8')).themeVersion
const themeVersionNumber=themeVersion.slice(themeVersion.indexOf('@')+1)
const packageVersion=JSON.parse(readFileSync(path('package.json'),'utf8')).version
async function bundle() {
  execFileSync(process.execPath,['scripts/build-validator-release.mjs'])
  return loadValidatorRelease(path('validator/release.json'),path('dist/composition-validator.mjs'))
}
async function seed(t,validator) {
  const data=await setup(t,'music',{validator})
  const draft=data.run('blueprint_generate',proposal(data))
  const checked=data.run('blueprint_validate',{blueprintRef:ref(draft)})
  const approved=await data.engine.manage('blueprint_approve',{blueprintRef:ref(checked)},{},data.scope)
  return { ...data, input:{
    blueprintRef:ref(approved),themeVersion,ruleVersion:'proposal-2',adapterVersion:`native-css@${packageVersion}`,
    nodes:[{id:'player',role:'card',material:'glass',state:'default',themeVersion,mountContext:'inline',adapter:'native-css',component:{id:'card',revision:1}}],
    mappingGaps:[],implementationNotes:['Music prototype layout'],
  }}
}

test('records the actual offline validator revision, exports linked evidence, rejects stale and unauthorized refs',async t=>{
  const validator=await bundle()
  const {engine,scope,other,run,input}=await seed(t,validator)
  const draft=run('spec_save',input,{idempotencyKey:'draft'})
  assert.throws(()=>run('spec_export',{specRef:ref(draft),format:'json'}),{code:'validation_failed'})
  const call={specRef:ref(draft)}
  const result=run('validation_record',call,{idempotencyKey:'run'})
  assert.equal(result.record.validatorVersion,validator.manifest.validatorVersion)
  assert.equal(result.spec.status,'validated')
  assert.deepEqual(result.record.specRef,ref(result.spec))
  assert.deepEqual(result.spec.validationRecord,ref(result.record))
  assert.deepEqual(run('validation_record',call,{idempotencyKey:'run'}),result)
  assert.throws(()=>run('validation_record',call),{code:'conflict'})
  assert.deepEqual(JSON.parse(run('spec_export',{specRef:ref(result.spec),format:'json'}).content),{spec:result.spec,record:result.record})
  assert.equal(run('spec_export',{specRef:ref(result.spec),format:'markdown'}).mediaType,'text/markdown')
  assert.equal(run('spec_list',{blueprintRef:input.blueprintRef}).versions.length,2)
  assert.throws(()=>engine.execute('spec_get',ref(draft),other),{code:'not_found'})
  engine.grantSource(scope,'upload',false,1)
  assert.throws(()=>run('spec_export',{specRef:ref(result.spec),format:'json'}),{code:'revoked'})
})

test('an invalid spec stays draft and an untrusted running version does not create a new revision',async t=>{
  const validator=await bundle()
  const {run,input}=await seed(t,validator)
  const draft=run('spec_save',{...input,nodes:[{...input.nodes[0],adapter:'unsupported'}]})
  const failure=run('validation_record',{specRef:ref(draft)})
  assert.equal(failure.record.valid,false)
  assert.equal(failure.spec.status,'draft')
  assert.throws(()=>run('spec_export',{specRef:ref(failure.spec),format:'json'}),{code:'validation_failed'})
  const live=validator.run
  validator.run=input=>({...live(input),validatorVersion:'untrusted'})
  assert.throws(()=>run('validation_record',{specRef:ref(failure.spec)}),{code:'unsupported_version'})
  assert.equal(run('spec_list',{blueprintRef:input.blueprintRef}).versions.length,2)
})

test('the real stdio entry completes MCP negotiation and serves package metadata',async t=>{
  const {spawnSync}=await import('node:child_process')
  const {scope,path:db}=await setup(t)
  const validator=await bundle()
  const messages=[
    {jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'contract-test',version:'1'}}},
    {jsonrpc:'2.0',method:'notifications/initialized'},
    {jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'theme_get',arguments:{theme:'flat-glass',version:themeVersionNumber}}},
    {jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'rules_get',arguments:{theme:'flat-glass',version:themeVersionNumber,scope:'proposal-1'}}},
  ].map(item=>JSON.stringify(item)).join('\n')+'\n'
  const processResult=spawnSync(process.execPath,['prototypes/reference-engine/interfaces/mcp/server.mjs',db,scope.workspaceId,scope.projectId],{
    input:messages,encoding:'utf8',env:{...process.env,VEYRUI_MCP_HOST_ID:'stdio-test',
      VEYRUI_VALIDATOR_MANIFEST:path('validator/release.json'),VEYRUI_VALIDATOR_EXECUTABLE:path('dist/composition-validator.mjs'),
      VEYRUI_THEME_METADATA:path('components/metadata.json')},
  })
  assert.equal(processResult.status,0,processResult.stderr)
  const [startup,metadata,rules]=processResult.stdout.trim().split('\n').map(line=>JSON.parse(line))
  assert.equal(startup.result.protocolVersion,'2025-06-18')
  assert.equal(metadata.result.structuredContent.themeVersion,validator.manifest.themeVersion)
  assert.equal(rules.result.structuredContent.ruleVersion,'proposal-1')
})
