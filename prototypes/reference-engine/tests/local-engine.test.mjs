import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { createLoopbackServer } from '../src/api/http.mjs'
import { localCommand } from '../src/cli/main.mjs'
import { open, source, target } from './fixtures/local-engine-fixture.mjs'

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(),'veyrui-e26-'))
  const path = join(directory,'local.sqlite')
  const engine = open(path)
  t.after(() => { engine.close(); rmSync(directory,{recursive:true,force:true}) })
  const workspace = engine.execute('workspace_create',{name:'Fixture workspace'})
  const project = name => engine.execute('project_create',{name, workspaceId:workspace.id}).id
  const scope = {workspaceId:workspace.id,projectId:project('One')}
  const other = {...scope,projectId:project('Two')}
  return {engine,path,workspace,scope,other}
}

function reference(engine,scope) {
  engine.registerSource(scope,source)
  engine.setSourceStatus(scope,target.sourceId,'enabled',1)
  engine.grantSource(scope,target.sourceId,true,0)
  const item = engine.execute('reference_store',{
    sourceId:target.sourceId, url:'https://example.invalid/design', category:'fixture',
    rightsEvidence:{kind:'license',evidenceRef:'e1',declaredUses:['link','inspect','cache'],statement:'fixture'},
  },scope,{idempotencyKey:'store'})
  return { id:item.id, revision:item.revision, action:'inspect' }
}

test('CLI and authenticated loopback HTTP replay the same request using the same real service', async t => {
  const {engine,workspace,scope} = fixture(t)
  const ref = reference(engine,scope)
  const token = 'local-test-credential-000000000000000'
  const {server,listen} = createLoopbackServer(engine,token)
  listen()
  await once(server,'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  const base = 'http://127.0.0.1:' + server.address().port
  const request = (path, options = {}) => fetch(base + path, {headers:{authorization:'Bearer ' + token},...options})
  const listing = '/v1/workspaces/' + workspace.id + '/projects'
  assert.equal((await fetch(base + listing)).status,401)
  assert.deepEqual(await (await request(listing)).json(), localCommand(engine,'project_list',{input:{workspaceId:workspace.id}}))
  const path = listing + '/' + scope.projectId + '/references/' + ref.id + '?action=inspect&revision=1'
  assert.deepEqual(await (await request(path)).json(),localCommand(engine,'reference_inspect',{scope,input:ref}))
  assert.equal((await request('/v1/workspaces/' + workspace.id,{method:'DELETE'})).status,404)
})

test('cross-project access, real archive fencing, and live E22 revocation gate jobs and cached material', t => {
  const {engine,scope,other,workspace} = fixture(t)
  const ref = reference(engine,scope)
  assert.throws(() => engine.execute('reference_inspect',ref,other),{code:'not_found'})
  const cold = performance.now()
  assert.equal(engine.inspectCached(scope,ref,'web').hit,false)
  const coldMs = performance.now() - cold
  const hot = performance.now()
  assert.equal(engine.inspectCached(scope,ref,'web').hit,true)
  t.diagnostic(`Synthetic local cache sample: cold ${coldMs.toFixed(3)} ms, hot ${(performance.now()-hot).toFixed(3)} ms`)
  const ticket = engine.submitInspection(scope,ref,'job-1')
  const job = engine.claim('fixture-worker')
  engine.execute('workspace_archive',{id:workspace.id,expectedRevision:1})
  assert.throws(() => engine.finishInspection(job),{code:'conflict'})
  assert.equal(engine.execute('job_get',ticket,scope).status,'cancelled')
  engine.execute('workspace_restore',{id:workspace.id,expectedRevision:2})
  assert.equal(engine.inspectCached(scope,ref,'web').hit,false)
  engine.submitInspection(scope,ref,'job-2')
  const next = engine.claim('fixture-worker')
  engine.revokeDecision(scope,target,1)
  assert.equal(engine.finishInspection(next).error.code,'forbidden')
  assert.throws(() => engine.inspectCached(scope,ref,'web'),{code:'revoked'})
})

test('SIGKILL after deletion leaves durable cleanup; reopen removes only affected derived state', t => {
  const {engine,scope,workspace,path} = fixture(t)
  const ref = reference(engine,scope)
  engine.inspectCached(scope,ref,'web')
  engine.submitInspection(scope,ref,'job-1')
  engine.execute('workspace_archive',{id:workspace.id,expectedRevision:1})
  const child = spawnSync(process.execPath,[fileURLToPath(new URL('./fixtures/local-engine-fixture.mjs',import.meta.url)),'delete',path,workspace.id])
  assert.equal(child.signal,'SIGKILL',child.stderr.toString())
  assert.throws(() => engine.execute('reference_inspect',ref,scope),{code:'not_found'})
  const restarted = open(path)
  try {
    const reports = restarted.recover()
    assert.equal(reports.length,1)
    assert.equal(reports[0].references,1)
    assert.ok(reports[0].jobs >= 1)
    assert.deepEqual(restarted.recover(),[])
    assert.equal(restarted.execute('workspace_get',{id:workspace.id}).status,'deleted')
    const db = new DatabaseSync(path,{readOnly:true})
    try {
      assert.equal(db.prepare("SELECT json_extract(body,'$.status') AS status FROM e24_bindings").get().status,'removed')
      assert.equal(db.prepare('SELECT count(*) AS n FROM engine_scoped_cache').get().n,0)
    } finally { db.close() }
  } finally { restarted.close() }
})

test('the standalone management CLI opens a private database and returns JSON', t => {
  const directory = mkdtempSync(join(tmpdir(),'veyrui-cli-'))
  t.after(() => rmSync(directory,{recursive:true,force:true}))
  const path = join(directory,'standalone.sqlite')
  const cli = fileURLToPath(new URL('../src/cli/main.mjs',import.meta.url))
  const processResult = spawnSync(process.execPath,[cli,path,'workspace_list'],{encoding:'utf8'})
  assert.equal(processResult.status,0,processResult.stderr)
  assert.deepEqual(JSON.parse(processResult.stdout),{items:[]})
})
