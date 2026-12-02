import assert from 'node:assert/strict'
import {test} from 'node:test'
import {setup,ref,proposal} from './fixture.mjs'

test('recorded music and finance proposals produce different structures and immutable validated history',async t=>{
  const music=await setup(t), finance=await setup(t,'finance')
  const nav=[]
  for(const data of [music,finance]) {
    const input=proposal(data)
    const draft=data.run('blueprint_generate',input,{idempotencyKey:'generate'})
    const validated=data.run('blueprint_validate',{blueprintRef:ref(draft)},{idempotencyKey:'validate'})
    assert.equal(validated.revision,2)
    assert.equal(data.run('blueprint_get',ref(draft)).status,'draft')
    assert.deepEqual(data.run('blueprint_validate',{blueprintRef:ref(draft)},{idempotencyKey:'validate'}),validated)
    assert.throws(()=>data.run('blueprint_validate',{blueprintRef:ref(draft)}),{code:'conflict'})
    assert.deepEqual(data.run('blueprint_list',{}).versions,[ref(draft),ref(validated)])
    assert.ok(validated.openQuestions.some(gap=>gap.includes('viewport')))
    nav.push(validated.pages.map(page=>page.regions[0].role).join('/')+' '+validated.navigation[0].trigger)
  }
  assert.notEqual(...nav)
  t.diagnostic(nav.join(' | '))
})

test('rejects dangling refs, illegal region cycles, absent viewport evidence and incomplete validation',async t=>{
  const data=await setup(t), {run}=data
  const input=proposal(data,{missing:true})
  const draft=run('blueprint_generate',input)
  assert.ok(draft.openQuestions.some(text=>text.includes('Queue')))
  assert.throws(()=>run('blueprint_validate',{blueprintRef:ref(draft)}),/pages\/Queue/)
  const broken=structuredClone(input)
  broken.pages[0].regions[0].parentId='primary'
  assert.throws(()=>run('blueprint_generate',broken),/parent cycle/)
  broken.pages[0].regions[0].parentId='missing'
  assert.throws(()=>run('blueprint_generate',broken),/missing parent/)
  const fabricated=structuredClone(input)
  fabricated.pages[0].breakpoints[0].origin='observed'
  assert.throws(()=>run('blueprint_generate',fabricated),/recorded viewports/)
  const wrong=structuredClone(input)
  wrong.pages[0].regions[0].evidence=[{id:'another-analysis',revision:1}]
  assert.throws(()=>run('blueprint_generate',wrong),/outside the page Pack/)
  data.engine.grantSource(data.scope,'upload',false,1)
  assert.throws(()=>run('blueprint_get',ref(draft)),{code:'revoked'})
  assert.deepEqual(run('blueprint_list',{}).versions,[])
})
