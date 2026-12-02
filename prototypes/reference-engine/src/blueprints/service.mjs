import {randomUUID} from 'node:crypto'
import {transaction} from '../sources/registry.mjs'
import {validateContract,validateOperationOutput} from '../contracts.mjs'
import {checked,fail,openVersions,scopeKey} from '../packs/storage.mjs'
import {verifyBlueprint} from './validate.mjs'

export function createBlueprintService(db,{projects,packs,analysis,now}) {
  const versions=openVersions(db,'e51_blueprints')
  const cursors=new Map()
  let bindings=(_scope)=>[]
  function live(scope,value,complete=false) {
    const pack=packs.getInTransaction(scope,value.pack)
    const snapshot=packs.definition(scope,value.product)
    const check=ref=>analysis.readInTransaction(scope,ref)
    return verifyBlueprint(value,snapshot,pack,check,{complete})
  }
  function get(scope,ref,complete=false) {
    projects.assertProjectAccess(scope)
    const value=versions.get(scope,ref.id,ref.revision)
    live(scope,value,complete)
    return value
  }
  function current(scope,ref,status) {
    const result=get(scope,ref,true)
    if(result.status!==status || versions.get(scope,ref.id).revision!==ref.revision) {
      fail('conflict','Only the latest '+status+' revision can be changed')
    }
    return result
  }
  return {
    attachBindings(read) {bindings=read},
    getInTransaction:get,
    latestForMutationInTransaction:current,
    appendInTransaction(scope,value) {return versions.append(scope,validateContract('LayoutBlueprint',value))},
    execute(operation,input,scope,{idempotencyKey=undefined}={}) {
      checked(operation,input)
      const reading=operation==='blueprint_get'||operation==='blueprint_list'
      return transaction(db,()=>{
        projects.assertProjectAccess(scope,{write:!reading})
        if(operation==='blueprint_get') return validateOperationOutput(operation,get(scope,input))
        if(operation==='blueprint_list') {
          const partition=JSON.stringify([scope.ownerId,...scopeKey(scope)])
          let all,index=0
          if(input.cursor) {
            const token=cursors.get(input.cursor)
            if(!token || token.partition!==partition || token.expires<=now()) fail('not_found','Blueprint cursor unavailable')
            all=token.all;index=token.index
          } else all=versions.list(scope)
          const visible=[]
          while(index<all.length && visible.length<50) {
            const candidate=all[index++]
            try {get(scope,candidate);visible.push(candidate)}
            catch(error) {
              if(!['forbidden','revoked','stale_resource','asset_unavailable','not_found'].includes(error.code)) throw error
            }
          }
          let nextCursor
          if(index<all.length) {
            for(const [key,val] of cursors) if(val.expires<=now()) cursors.delete(key)
            if(cursors.size>=500) cursors.delete(cursors.keys().next().value)
            nextCursor=randomUUID()
            cursors.set(nextCursor,{all,index,partition,expires:now()+60_000})
          }
          return validateOperationOutput(operation,{versions:visible,bindings:bindings(scope),...(nextCursor?{nextCursor}:{})})
        }
        return versions.write(scope,operation,input,idempotencyKey,()=>{
          if(operation==='blueprint_generate') {
            const candidate={...input,id:randomUUID(),revision:1,status:'draft'}
            return versions.append(scope,{...candidate,openQuestions:live(scope,candidate)})
          }
          const previous=current(scope,input.blueprintRef,'draft')
          return versions.append(scope,{...previous,status:'validated',revision:previous.revision+1})
        },ref=>get(scope,ref))
      },!reading)
    },
  }
}
