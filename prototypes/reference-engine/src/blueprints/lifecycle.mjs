import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {validateContract,validateOperationOutput} from '../contracts.mjs'
import {transaction} from '../sources/registry.mjs'
import {blueprintConfirmationRequest,confirmationReceiptDigest} from '../owner/confirm.mjs'
import {localOwnerId,proveLocalPresence} from '../owner/presence.mjs'
import {checked,fail,refKey,scopeKey} from '../packs/storage.mjs'

const schema=readFileSync(new URL('../../storage/052-blueprint-bindings.sql',import.meta.url),'utf8')
export const ownerBlueprintOperations=new Set(['blueprint_approve','blueprint_set_current','blueprint_withdraw'])
const unavailable=new Set(['revoked','forbidden','stale_resource','asset_unavailable','not_found'])

export function createBlueprintLifecycle(db,{projects,blueprints,confirmations,now,provePresence=proveLocalPresence,resolveOwner=localOwnerId}) {
  db.exec(schema)
  const pointer=db.prepare('SELECT body FROM e52_current WHERE workspace_id=? AND project_id=?')
  const active=db.prepare(`SELECT c.project_id,c.workspace_id FROM e52_current c JOIN e21_workspaces w
    ON w.id=c.workspace_id WHERE w.owner_id=?`)
  const replace=db.prepare(`INSERT INTO e52_current VALUES(?,?,?)
    ON CONFLICT(workspace_id,project_id) DO UPDATE SET body=excluded.body`)
  const remove=db.prepare('DELETE FROM e52_current WHERE workspace_id=? AND project_id=?')
  const blocked=db.prepare('SELECT 1 FROM e52_withdrawn WHERE workspace_id=? AND project_id=? AND blueprint_id=? AND revision=?')
  const block=db.prepare('INSERT OR IGNORE INTO e52_withdrawn VALUES(?,?,?,?)')
  const insertEvent=db.prepare('INSERT INTO e52_binding_events VALUES(?,?,?,?,?,?,?,?,?)')
  const saveReceipt=db.prepare('INSERT INTO e21_operation_receipts VALUES(?,?,?,?,?,?,?)')
  const updateProject=db.prepare(`UPDATE e21_projects SET revision=revision+1
    WHERE workspace_id=? AND id=? AND revision=? AND status='active'`)
  const events=db.prepare(`SELECT body FROM e52_binding_events e WHERE workspace_id=? AND project_id=? AND NOT EXISTS (
    SELECT 1 FROM e52_binding_events n WHERE n.workspace_id=e.workspace_id AND
    n.project_id=e.project_id AND n.binding_id=e.binding_id AND n.revision>e.revision)
    ORDER BY binding_id`)

  function current(scope) {
    const row=pointer.get(...scopeKey(scope))
    return row ? JSON.parse(String(row.body)) : null
  }
  function event(scope,value,action,reason,previous=null) {
    validateContract('ProjectBlueprint',value)
    insertEvent.run(...scopeKey(scope),value.id,value.revision,action,new Date(now()).toISOString(),reason,
      previous===null?null:JSON.stringify(previous),JSON.stringify(value))
    return value
  }

  function prepare(scope,operation,input) {
    const project=projects.assertProjectAccess(scope,{write:true})
    if(operation==='blueprint_approve') {
      return blueprints.latestForMutationInTransaction(scope,input.blueprintRef,'validated')
    }
    if(project.revision!==input.expectedProjectRevision) fail('conflict','Project revision changed')
    const previous=current(scope)
    if(operation==='blueprint_withdraw') {
      if(!input.reason.trim()) fail('invalid_input','Withdrawal needs a reason')
      if(!previous || refKey(previous.blueprint)!==refKey(input.blueprintRef)) fail('conflict','Requested blueprint is not current')
      return previous
    }
    const target=blueprints.getInTransaction(scope,input.blueprintRef,true)
    if(target.status!=='approved'||blocked.get(...scopeKey(scope),target.id,target.revision)) {
      fail('conflict','Selection requires an effective approved blueprint')
    }
    if(previous&&refKey(previous.blueprint)===refKey(input.blueprintRef)) fail('conflict','Blueprint is already current')
    return target
  }

  function perform(scope,operation,request,binding,idempotencyKey) {
    return transaction(db,()=>{
      const {confirmation,...input}=request
      checked(operation,request)
      const before=prepare(scope,operation,input)
      if(!confirmations.consumeConfirmation(db,{...binding,confirmation})) fail('owner_confirmation_required','Valid one-time Owner confirmation required')
      let result
      if(operation==='blueprint_approve') {
        result=blueprints.appendInTransaction(scope,{...before,revision:before.revision+1,status:'approved'})
      } else {
        if(updateProject.run(...scopeKey(scope),input.expectedProjectRevision).changes!==1) fail('conflict','Project revision changed')
        const previous=current(scope)
        if(operation==='blueprint_withdraw') {
          result=event(scope,{...previous,revision:previous.revision+1,status:'withdrawn',selectedBy:scope.ownerId},
            operation,input.reason,previous)
          block.run(...scopeKey(scope),input.blueprintRef.id,input.blueprintRef.revision)
          remove.run(...scopeKey(scope))
        } else {
          if(previous) event(scope,{...previous,revision:previous.revision+1,status:'superseded',selectedBy:scope.ownerId},
            operation,'Replaced by '+refKey(input.blueprintRef),previous)
          result=event(scope,{id:randomUUID(),revision:1,status:'current',projectId:scope.projectId,
            blueprint:input.blueprintRef,selectedBy:scope.ownerId},operation,'Selected by the local Owner',previous)
          replace.run(...scopeKey(scope),JSON.stringify(result))
        }
      }
      validateOperationOutput(operation,result)
      saveReceipt.run(scope.ownerId,...scopeKey(scope),operation,idempotencyKey,confirmationReceiptDigest(request),JSON.stringify(result))
      return result
    })
  }

  function reconcile(ownerId) {
    return transaction(db,()=>{
      for(const row of active.all(ownerId)) {
        const scope={ownerId,workspaceId:String(row.workspace_id),projectId:String(row.project_id)}
        const before=current(scope)
        try { blueprints.getInTransaction(scope,before.blueprint,true) }
        catch(error) {
          if(!unavailable.has(error.code)) throw error
          event(scope,{...before,revision:before.revision+1,status:'withdrawn',selectedBy:ownerId},
            'authorization_withdrawn','Live evidence or project unavailable: '+error.code,before)
          remove.run(...scopeKey(scope))
          // Fence requests rendered while this pointer was still current.
          db.prepare('UPDATE e21_projects SET revision=revision+1 WHERE workspace_id=? AND id=?').run(...scopeKey(scope))
        }
      }
    })
  }
  blueprints.attachBindings(scope=>events.all(...scopeKey(scope)).map(row=>JSON.parse(String(row.body))).filter(binding=>{
    if(binding.status!=='current') return true
    try {blueprints.getInTransaction(scope,binding.blueprint,true);return true}
    catch(error) {
      if(unavailable.has(error.code)) return false
      throw error
    }
  }))
  return {
    reconcile,
    async manage(operation,input,scope,{idempotencyKey=undefined}={}) {
      if(!ownerBlueprintOperations.has(operation)||!scope.ownerId||resolveOwner()!==scope.ownerId) fail('unauthenticated','Trusted local Owner required')
      if(!input || Object.hasOwn(input,'confirmation')) fail('invalid_input','Caller cannot supply Owner confirmation')
      checked(operation,{...input,confirmation:'private'})
      input=structuredClone(input)
      const key=idempotencyKey??randomUUID()
      if(typeof key!=='string'||!key) fail('invalid_input','Invalid idempotency key')
      const binding=blueprintConfirmationRequest(operation,input,scope)
      function replay() {
        return transaction(db,()=>{
          projects.assertProjectAccess(scope)
          const prior=confirmations.readReceipt(binding,key)
          if(prior===null) fail('conflict','Idempotency key belongs to another request')
          if(prior) {
            if(operation==='blueprint_approve') blueprints.getInTransaction(scope,prior,true)
            if(operation==='blueprint_set_current') blueprints.getInTransaction(scope,prior.blueprint,true)
            return validateOperationOutput(operation,prior)
          }
        },false)
      }
      const existing=replay()
      if(existing) return existing
      const target=transaction(db,()=>prepare(scope,operation,input),false)
      const details={action:operation,name:target.product?.id??input.blueprintRef.id,id:input.blueprintRef.id,
        revision:input.blueprintRef.revision,
        impact:`Workspace ${scope.workspaceId}, Project ${scope.projectId}`+
          (input.expectedProjectRevision===undefined?'':`, project revision ${input.expectedProjectRevision}`) +
          (input.reason?`, reason: ${input.reason}`:''),
      }
      if(await provePresence(Object.freeze(details))!==true) fail('owner_confirmation_required','Verified local Owner confirmation required')
      const concurrent=replay()
      if(concurrent) return concurrent
      try {
        return confirmations.withConfirmation(binding,input,key,request=>perform(scope,operation,request,binding,key))
      } catch(error) {
        if(error.code==='conflict') {
          const completed=replay()
          if(completed) return completed
        }
        throw error
      }
    },
  }
}
