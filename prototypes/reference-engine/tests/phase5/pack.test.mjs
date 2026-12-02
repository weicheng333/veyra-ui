import assert from 'node:assert/strict'
import {test} from 'node:test'
import {setup,ref} from './fixture.mjs'

test('one image for Player, Playlist and Queue; patch only Queue, replay and read immutable history',async t=>{
  const {run,groups,product}=await setup(t)
  const pack=run('reference_pack',{product,pages:groups},{idempotencyKey:'pack'})
  assert.equal(pack.status,'ready')
  assert.deepEqual(run('reference_pack',{product,pages:groups},{idempotencyKey:'pack'}),pack)
  const input={id:pack.id,expectedRevision:1,group:{...groups[2],queries:['reorder next']}}
  const next=run('pack_page_update',input,{idempotencyKey:'patch'})
  assert.equal(next.revision,2);assert.equal(next.pages[2].revision,2)
  assert.equal(JSON.stringify(next.pages.slice(0,2)),JSON.stringify(pack.pages.slice(0,2)))
  assert.throws(()=>run('pack_page_update',input),{code:'conflict'})
  assert.throws(()=>run('pack_page_update',{...input,expectedRevision:2}),{code:'conflict'})
  assert.deepEqual(run('pack_get',ref(pack)),pack)
})

test('rejects wrong pages, wrong analysis association, cross-project/expired rights and undocumented gaps',async t=>{
  const {run,groups,product,engine,scope,other}=await setup(t)
  const create=pages=>run('reference_pack',{product,pages})
  assert.throws(()=>create([{...groups[0],pageId:'Elsewhere'}]),{code:'invalid_input'})
  assert.throws(()=>create([{...groups[0],items:[]}]),{code:'invalid_input'})
  assert.throws(()=>create([{...groups[0],items:[],analyses:[]}]),{code:'validation_failed'})
  const pack=create([{...groups[0],items:[],analyses:[],gaps:['no source']}])
  assert.equal(pack.status,'partial')
  const ready=create(groups)
  assert.throws(()=>engine.execute('pack_get',ref(ready),other),{code:'not_found'})
  engine.grantSource(scope,'upload',false,1)
  assert.throws(()=>run('pack_get',ref(ready)),{code:'revoked'})
})

test('competing processes update one Queue revision exactly once',async t=>{
  const {spawn}=await import('node:child_process')
  const {fileURLToPath}=await import('node:url')
  const {run,groups,product,path,scope}=await setup(t)
  const pack=run('reference_pack',{product,pages:groups})
  const script=fileURLToPath(new URL('./pack-worker.mjs',import.meta.url))
  function contender(query) {
    return new Promise((resolve,reject)=>{
      const input={id:pack.id,expectedRevision:1,group:{...groups[2],queries:[query]}}
      const worker=spawn(process.execPath,[script,path,JSON.stringify(scope),JSON.stringify(input)])
      let output='',error=''
      worker.stdout.on('data',chunk=>output+=chunk)
      worker.stderr.on('data',chunk=>error+=chunk)
      worker.on('error',reject)
      worker.on('close',code=>{
        if(code) reject(new Error(error))
        else {
          try {resolve(JSON.parse(output))} catch(cause) {reject(cause)}
        }
      })
    })
  }
  const results=await Promise.all([contender('first'),contender('second')])
  assert.equal(results.filter(result=>result.revision===2).length,1)
  assert.equal(results.filter(result=>result.code==='conflict').length,1)
  assert.equal(JSON.stringify(run('pack_get',{id:pack.id}).pages.slice(0,2)),JSON.stringify(pack.pages.slice(0,2)))
})
