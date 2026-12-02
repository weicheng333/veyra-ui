import {randomUUID} from 'node:crypto'
import {transaction} from '../sources/registry.mjs'
import {validateContract} from '../contracts.mjs'
import {checked,definitionLookup,fail,openVersions,refKey} from './storage.mjs'

export function createPackService(db,{projects,references,analysis,now}) {
  const versions=openVersions(db,'e50_packs')
  const definition=definitionLookup(db)
  function verify(scope,pack) {
    const snapshot=definition(scope,pack.product)
    const pages=new Set(snapshot.pages.map(page=>page.id))
    const groups=new Set()
    for(const group of pack.pages) {
      if(!pages.has(group.pageId)||groups.has(group.pageId)) fail('invalid_input',`pages/${group.pageId}: unknown or duplicate page`)
      groups.add(group.pageId)
      const items=new Set()
      for(const entry of group.items) {
        const key=refKey(entry.item)
        if(items.has(key)||!entry.applicability.trim()) fail('invalid_input',`pages/${group.pageId}: invalid or duplicate item`)
        items.add(key)
        try {references.assertUseInTransaction(scope,entry.item,'link')}
        catch(error) {
          if(error.code!=='forbidden') throw error
          references.assertUseInTransaction(scope,entry.item,'inspect')
        }
      }
      const seen=new Set()
      for(const ref of group.analyses) {
        const key=refKey(ref)
        if(seen.has(key)||!items.has(refKey(analysis.readInTransaction(scope,ref).item))) {
          fail('invalid_input',`pages/${group.pageId}/analyses/${ref.id}: analysis must match an exact page item`)
        }
        seen.add(key)
      }
      if(!items.size&&!group.gaps.some(gap=>gap.trim())) fail('validation_failed',`pages/${group.pageId}: record a gap for missing evidence`)
    }
    return pack
  }
  function get(scope,ref) {
    projects.assertProjectAccess(scope)
    return verify(scope,versions.get(scope,ref.id,ref.revision))
  }
  function save(scope,pack) {
    verify(scope,pack)
    const expected=definition(scope,pack.product).pages.length
    const status=expected>0 && pack.pages.length===expected && pack.pages.every(g=>g.items.length&& !g.gaps.length)?'ready':'partial'
    return versions.append(scope,validateContract('DesignReferencePack',{...pack,status}))
  }
  return {
    definition,
    getInTransaction:get,
    execute(operation,input,scope,{idempotencyKey=undefined}={}) {
      if(operation==='pack_get') {
        if(!input || typeof input.id!=='string'||!input.id || Object.keys(input).some(k=>!['id','revision'].includes(k)) ||
          (input.revision!==undefined&&(!Number.isSafeInteger(input.revision)||input.revision<1))) fail('invalid_input','Invalid Pack identifier or revision')
        return transaction(db,()=>get(scope,input),false)
      }
      checked(operation,input)
      return transaction(db,()=>{
        projects.assertProjectAccess(scope,{write:true})
        return versions.write(scope,operation,input,idempotencyKey,()=>{
          if(operation==='reference_pack') {
            if(input.pages.some(group=>group.revision!==1)) fail('invalid_input','New page groups start at revision 1')
            return save(scope,{...input,id:randomUUID(),revision:1,createdAt:new Date(now()).toISOString()})
          }
          const prior=versions.get(scope,input.id)
          const previous=prior.pages.find(group=>group.pageId===input.group.pageId)
          if(prior.revision!==input.expectedRevision || input.group.revision!==(previous?.revision??1)) fail('conflict','Pack or page group revision changed')
          const group={...input.group,revision:previous?previous.revision+1:1}
          const pages=previous?prior.pages.map(page=>page.pageId===group.pageId?group:page):[...prior.pages,group]
          return save(scope,{...prior,pages,revision:prior.revision+1})
        },ref=>get(scope,ref))
      })
    },
  }
}
