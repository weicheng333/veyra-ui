import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {test} from 'node:test'
import {open} from '../assets/fixture.mjs'
import {setup,ref,proposal} from './fixture.mjs'

async function approved(data,key) {
  const draft=data.run('blueprint_generate',proposal(data))
  const validated=data.run('blueprint_validate',{blueprintRef:ref(draft)})
  const action={blueprintRef:ref(validated)}
  const result=await data.engine.manage('blueprint_approve',action,{idempotencyKey:key},data.scope)
  assert.equal(result.status,'approved')
  assert.deepEqual(await data.engine.manage('blueprint_approve',action,{idempotencyKey:key},data.scope),result)
  return ref(result)
}
const select=(data,target,revision,key)=>data.engine.manage('blueprint_set_current',{
  blueprintRef:target,expectedProjectRevision:revision,
},{idempotencyKey:key},data.scope)
const getProject=data=>data.run('project_get',{workspaceId:data.scope.workspaceId,id:data.scope.projectId})

test('approval is private, concurrent selection fences by project revision, history is selectable, explicit withdrawal blocks reuse',async t=>{
  const data=await setup(t)
  const {engine,scope,other,run}=data
  const first=await approved(data,'approve1'), second=await approved(data,'approve2')
  assert.throws(()=>run('blueprint_approve',{blueprintRef:first,confirmation:'fake'}),{code:'invalid_input'})
  await assert.rejects(engine.manage('blueprint_approve',{blueprintRef:first,confirmation:'fake'},{},scope),{code:'invalid_input'})
  await assert.rejects(engine.manage('blueprint_approve',{blueprintRef:first},{},other),{code:'not_found'})
  await assert.rejects(engine.manage('blueprint_approve',{blueprintRef:{id:first.id,revision:2}},{},scope),{code:'conflict'})
  const outcomes=await Promise.allSettled([select(data,first,1,'s1'),select(data,second,1,'s2')])
  assert.equal(outcomes.filter(result=>result.status==='fulfilled').length,1)
  assert.equal(outcomes.find(result=>result.status==='rejected').reason.code,'conflict')
  assert.equal(run('blueprint_list',{}).bindings.filter(binding=>binding.status==='current').length,1)
  const live=outcomes.find(result=>result.status==='fulfilled').value.blueprint
  const otherRef=live.id===first.id?second:first
  const replace=await select(data,otherRef,2,'s3')
  assert.equal(replace.blueprint.id,otherRef.id)
  await select(data,live,3,'rollback')
  assert.equal(run('blueprint_get',live).status,'approved')
  const withdrawn=await engine.manage('blueprint_withdraw',{blueprintRef:live,expectedProjectRevision:4,reason:'Owner withdrew this option'},{},scope)
  assert.equal(withdrawn.status,'withdrawn')
  assert.equal(run('blueprint_list',{}).bindings.filter(binding=>binding.status==='current').length,0)
  await assert.rejects(select(data,live,5,'reselect'),{code:'conflict'})
  assert.equal(getProject(data).revision,5)
  assert.equal((await select(data,otherRef,5,'restore-another')).status,'current')
  engine.grantSource(scope,'upload',false,1)
  assert.equal(run('blueprint_list',{}).bindings.filter(binding=>binding.status==='current').length,0)
  await assert.rejects(select(data,otherRef,7,'revoked'),{code:'revoked'})
})

test('a killed selection transaction rolls back pointer, Project revision and credential consumption',async t=>{
  const data=await setup(t)
  const first=await approved(data,'first'), second=await approved(data,'second')
  await select(data,first,1,'original')
  const worker=fileURLToPath(new URL('./selection-worker.mjs',import.meta.url))
  const result=spawnSync(process.execPath,[worker,data.path,JSON.stringify(data.scope),JSON.stringify(second)],{encoding:'utf8'})
  assert.equal(result.signal,'SIGKILL',result.stderr)
  assert.match(result.stdout,/pointer updated before commit/)
  const restarted=open(data.path)
  try {
    const list=restarted.execute('blueprint_list',{},data.scope)
    assert.deepEqual(list.bindings.find(binding=>binding.status==='current').blueprint,first)
    assert.equal(getProject(data).revision,2)
    const db=new DatabaseSync(data.path,{readOnly:true})
    try {
      const row=db.prepare("SELECT consumed_at FROM e25_owner_confirmations WHERE idempotency_key='killed'").get()
      assert.equal(row.consumed_at,null)
      assert.equal(db.prepare("SELECT count(*) AS n FROM e21_operation_receipts WHERE idempotency_key='killed'").get().n,0)
    } finally {db.close()}
    const retry=await restarted.manage('blueprint_set_current',{blueprintRef:second,expectedProjectRevision:2},{idempotencyKey:'killed'},data.scope)
    assert.equal(retry.status,'current')
  } finally {restarted.close()}
})

test('expired E25 confirmation rolls back approval without changing the validated revision',async t=>{
  let clock=Date.now()
  const data=await setup(t,'music',{now:()=>clock})
  const draft=data.run('blueprint_generate',proposal(data))
  const validated=data.run('blueprint_validate',{blueprintRef:ref(draft)})
  // Open a separate instance whose prepared INSERT advances the test clock after issuance.
  const original=DatabaseSync.prototype.prepare
  DatabaseSync.prototype.prepare=function(sql){
    const statement=original.call(this,sql)
    if(sql.includes('INSERT INTO e25_owner_confirmations VALUES')) {
      const run=statement.run.bind(statement)
      statement.run=(...args)=>{
        const result=run(...args)
        clock+=60_001
        return result
      }
    }
    return statement
  }
  let timed
  try {timed=open(data.path,{now:()=>clock})}
  finally {DatabaseSync.prototype.prepare=original}
  try {
    await assert.rejects(timed.manage('blueprint_approve',{blueprintRef:ref(validated)},{idempotencyKey:'expired'},data.scope),
      {code:'owner_confirmation_required'})
    assert.equal(timed.execute('blueprint_get',ref(validated),data.scope).status,'validated')
    assert.equal(timed.execute('blueprint_list',{},data.scope).versions.length,2)
  } finally {timed.close()}
})

test('E25 SQLite upgrade preserves an old deletion confirmation and idempotent receipt',async t=>{
  const data=await setup(t)
  const {scope,engine,path}=data
  const project={workspaceId:scope.workspaceId,id:scope.projectId}
  engine.execute('project_archive',{...project,expectedRevision:1})
  const deletion={...project,expectedRevision:2}
  const removed=await engine.manage('project_delete',deletion,{idempotencyKey:'historic'})
  const raw=new DatabaseSync(path)
  try {
    // Recreate the previous constraint, preserving the existing E25 row.
    const ddl=String(raw.prepare("SELECT sql FROM sqlite_master WHERE name='e25_owner_confirmations'").get().sql)
      .replace(", 'blueprint_approve', 'blueprint_set_current', 'blueprint_withdraw'",'')
    raw.exec('DROP INDEX e25_confirmation_consumed_key; ALTER TABLE e25_owner_confirmations RENAME TO previous_table')
    raw.exec(ddl)
    raw.exec('INSERT INTO e25_owner_confirmations SELECT * FROM previous_table; DROP TABLE previous_table')
  } finally {raw.close()}
  const restarted=open(path)
  try {
    assert.deepEqual(await restarted.manage('project_delete',deletion,{idempotencyKey:'historic'}),removed)
    const db=new DatabaseSync(path,{readOnly:true})
    try {assert.match(String(db.prepare("SELECT sql FROM sqlite_master WHERE name='e25_owner_confirmations'").get().sql),/blueprint_approve/)}
    finally { db.close() }
  } finally {restarted.close()}
})

test('E52 consumes the exact E25 credential only once inside the selection transaction',async t=>{
  const data=await setup(t)
  const first=await approved(data,'first'), second=await approved(data,'second')
  await select(data,first,1,'original')
  const worker=fileURLToPath(new URL('./selection-worker.mjs',import.meta.url))
  const result=spawnSync(process.execPath,[worker,data.path,JSON.stringify(data.scope),JSON.stringify(second),'replay'],{encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  assert.deepEqual(JSON.parse(result.stdout),{first:1,second:0})
  assert.deepEqual(data.run('blueprint_list',{}).bindings.find(binding=>binding.status==='current').blueprint,second)
})
