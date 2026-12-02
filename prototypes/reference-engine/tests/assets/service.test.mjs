import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { all,evidence,fixture,importImage,open,realPng } from './fixture.mjs'

const delivery=(asset,accepted=['inline'])=>({assetRef:asset.id,revision:asset.revision,accepted})

test('imports a real PNG, returns byte-identical inline and one-use resource deliveries, records scoped binding',async t=>{
  const {engine,scope,other,path}=fixture(t)
  const asset=await engine.execute('asset_import',importImage(),scope,{idempotencyKey:'image'})
  assert.deepEqual(await engine.execute('asset_import',importImage(),scope,{idempotencyKey:'image'}),asset)
  const {data,receipt}=engine.execute('asset_get',delivery(asset),scope)
  assert.ok(receipt)
  assert.deepEqual(Buffer.from(data,'base64'),realPng)
  assert.throws(()=>engine.execute('asset_inspect',{assetRef:asset.id},other),{code:'not_found'})
  assert.throws(()=>engine.execute('asset_inspect',{assetRef:asset.digest},other),{code:'not_found'})
  const resource=engine.execute('asset_get',delivery(asset,['resource']),scope)
  const secondHost=open(path,{hostId:'different-host'})
  try { assert.throws(()=>secondHost.execute('asset_redeem',{ticket:resource.uri},scope),{code:'asset_unavailable'}) }
  finally {secondHost.close()}
  const read=engine.execute('asset_redeem',{ticket:resource.uri},scope)
  assert.deepEqual(Buffer.from(read.data,'base64'),realPng)
  assert.throws(()=>engine.execute('asset_redeem',{ticket:resource.uri},scope),{code:'asset_unavailable'})
  const reference=engine.execute('reference_store',{assetRef:asset.id,sourceId:asset.sourceId,category:'image',rightsEvidence:evidence(all)},scope)
  assert.equal(engine.execute('reference_inspect',{id:reference.id,revision:reference.revision,action:'inspect'},scope).assetRef,asset.id)
  assert.throws(()=>engine.transitionAsset(scope,asset.id,'deleted'),{code:'conflict'})
  assert.equal(engine.execute('asset_inspect',{assetRef:asset.id},scope).revision,1)
})

test('metadata permission is separate from sending and revoked tickets stop working',async t=>{
  let now=Date.now()
  const {engine,scope}=fixture(t,{now:()=>now})
  await assert.rejects(engine.execute('asset_import',importImage('upload',['link']),scope),{code:'forbidden'})
  const inspect=await engine.execute('asset_import',importImage('upload',['inspect']),scope)
  assert.equal(engine.execute('asset_inspect',{assetRef:inspect.id},scope).id,inspect.id)
  assert.throws(()=>engine.execute('asset_get',delivery(inspect),scope),{code:'forbidden'})
  const full=await engine.execute('asset_import',importImage(),scope)
  const timeout=engine.execute('asset_get',delivery(full,['resource']),scope)
  now+=60_001
  assert.throws(()=>engine.execute('asset_redeem',{ticket:timeout.uri},scope),{code:'asset_unavailable'})
  const live=engine.execute('asset_get',delivery(full,['resource']),scope)
  engine.grantSource(scope,'upload',false,1)
  assert.throws(()=>engine.execute('asset_redeem',{ticket:live.uri},scope),{code:'revoked'})
})

test('rejects fake or corrupt formats, absolute paths, oversized encoded data, excessive pixel dimensions',async t=>{
  const {engine,scope}=fixture(t)
  const change=(field,value)=>{const input=importImage();input.origin[field]=value;return input}
  await assert.rejects(engine.execute('asset_import',change('declaredMime','image/jpeg'),scope),{code:'unsupported_format'})
  await assert.rejects(engine.execute('asset_import',change('upload',Buffer.from('not png').toString('base64')),scope),{code:'unsupported_format'})
  await assert.rejects(engine.execute('asset_import',change('upload',realPng.subarray(0,-8).toString('base64')),scope),{code:'unsupported_format'})
  await assert.rejects(engine.execute('asset_import',change('upload','A'.repeat(6*1024*1024)),scope),{code:'limit_exceeded'})
  assert.throws(()=>engine.execute('asset_import',change('path','/etc/passwd'),scope),{code:'invalid_input'})
  const large=Buffer.from(realPng);large.writeUInt32BE(5000,16)
  let checksum=0xffffffff
  for(const byte of large.subarray(12,29)) {
    checksum^=byte
    for(let bit=0;bit<8;bit++) checksum=(checksum>>>1)^((checksum&1)?0xedb88320:0)
  }
  large.writeUInt32BE((checksum^0xffffffff)>>>0,29)
  await assert.rejects(engine.execute('asset_import',change('upload',large.toString('base64')),scope),{code:'limit_exceeded'})
})

test('external replay pins version and rechecks scope, concurrent keyed imports persist one Asset',async t=>{
  let calls=0
  const {engine,scope,path}=fixture(t,{fetchAsset:async(_scope,request)=>{
    calls++;return {bytes:realPng,mime:'image/png',sourceRevision:request.externalId==='old'?'different':request.sourceRevision}
  }})
  const payload={origin:{sourceId:'external',externalId:'real-fixture',sourceRevision:'v1'},rightsEvidence:evidence(all)}
  await assert.rejects(engine.execute('asset_import',{...payload,rightsEvidence:evidence(['link'])},scope),{code:'forbidden'})
  assert.equal(calls,0)
  const [one,two]=await Promise.all([1,2].map(()=>engine.execute('asset_import',payload,scope,{idempotencyKey:'same'})))
  assert.equal(one.id,two.id)
  assert.deepEqual(Buffer.from(engine.execute('asset_get',delivery(one),scope).data,'base64'),realPng)
  await assert.rejects(engine.execute('asset_import',{...payload,origin:{...payload.origin,externalId:'old'}},scope),{code:'stale_resource'})
  const db=new DatabaseSync(path,{readOnly:true})
  try { assert.equal(db.prepare('SELECT count(*) AS n FROM e40_assets').get().n,1) } finally {db.close()}
})

test('failed SQLite write rolls back decisions and bytes; committed bytes survive a real child SIGKILL',async t=>{
  const {engine,scope,path}=fixture(t)
  const db=new DatabaseSync(path)
  try {
    db.exec("CREATE TRIGGER force_rollback BEFORE UPDATE ON e40_assets BEGIN SELECT RAISE(ABORT,'rollback fixture'); END")
    await assert.rejects(engine.execute('asset_import',importImage(),scope),/rollback fixture/)
    assert.equal(db.prepare('SELECT count(*) AS n FROM e22_rights_decisions').get().n,0)
    assert.equal(db.prepare('SELECT count(*) AS n FROM e40_assets').get().n,0)
    db.exec('DROP TRIGGER force_rollback')
  } finally {db.close()}
  const worker=fileURLToPath(new URL('./worker.mjs',import.meta.url))
  const stopped=spawnSync(process.execPath,[worker,path,JSON.stringify(scope),'before-commit'],{encoding:'utf8'})
  assert.equal(stopped.signal,'SIGKILL',stopped.stderr)
  assert.match(stopped.stdout,/inside transaction/)
  const recovery=new DatabaseSync(path,{readOnly:true})
  try {
    assert.equal(recovery.prepare('SELECT count(*) AS n FROM e40_assets').get().n,0)
    assert.equal(recovery.prepare('SELECT count(*) AS n FROM e22_rights_decisions').get().n,0)
  } finally {recovery.close()}
  const child=spawnSync(process.execPath,[worker,path,JSON.stringify(scope)],{encoding:'utf8'})
  assert.equal(child.signal,'SIGKILL',child.stderr)
  const asset=JSON.parse(child.stdout)
  const restart=open(path)
  try {
    assert.deepEqual(Buffer.from(restart.execute('asset_get',delivery(asset),scope).data,'base64'),realPng)
    restart.transitionAsset(scope,asset.id,'deleted')
    assert.throws(()=>restart.execute('asset_get',delivery(asset),scope),{code:'asset_unavailable'})
    const check=new DatabaseSync(path,{readOnly:true})
    try {assert.equal(check.prepare('SELECT bytes FROM e40_assets').get().bytes,null)} finally {check.close()}
  } finally {restart.close()}
})

test('temporary-only bytes never enter SQLite and cleanup retires references and persistent assets after deletion', async t => {
  const {engine,scope,path}=fixture(t)
  const temporary=await engine.execute('asset_import',importImage('upload',['inspect','sendToHost']),scope)
  assert.deepEqual(Buffer.from(engine.execute('asset_get',delivery(temporary),scope).data,'base64'),realPng)
  const reopened=open(path)
  try {
    assert.throws(()=>reopened.execute('asset_get',delivery(temporary),scope),{code:'asset_unavailable'})
  } finally {reopened.close()}
  const cached=await engine.execute('asset_import',importImage(),scope)
  const linked=engine.execute('reference_store',{assetRef:cached.id,sourceId:'upload',category:'image',rightsEvidence:evidence(all)},scope)
  engine.execute('project_archive',{workspaceId:scope.workspaceId,id:scope.projectId,expectedRevision:1})
  await engine.manage('project_delete',{workspaceId:scope.workspaceId,id:scope.projectId,expectedRevision:2},{idempotencyKey:'cleanup'})
  const cleanup=engine.recover()
  assert.equal(cleanup[0].references,1)
  assert.throws(()=>engine.execute('reference_inspect',{id:linked.id,revision:1,action:'inspect'},scope),{code:'not_found'})
  const audit=new DatabaseSync(path,{readOnly:true})
  try {
    assert.equal(audit.prepare('SELECT count(*) AS n FROM e40_assets WHERE bytes IS NOT NULL').get().n,0)
    assert.equal(audit.prepare("SELECT count(*) AS n FROM e40_assets WHERE json_extract(body,'$.status')='deleted'").get().n,2)
  } finally {audit.close()}
})
