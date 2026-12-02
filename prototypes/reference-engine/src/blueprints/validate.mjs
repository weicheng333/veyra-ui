import {fail,refKey} from '../packs/storage.mjs'

const issue=(path,message)=>fail('validation_failed',path+': '+message)

function verifyRegions(page,path) {
  const regions=new Map()
  const orders=new Set()
  for(const region of page.regions) {
    const slot=JSON.stringify([region.parentId??null,region.order])
    if(regions.has(region.id)||orders.has(slot)) issue(path+'/regions/'+region.id,'duplicate ID or sibling order')
    regions.set(region.id,region)
    orders.add(slot)
  }
  const done=new Set()
  for(const region of regions.values()) {
    let current=region
    const trail=new Set()
    while(current && !done.has(current.id)) {
      if(trail.has(current.id)) issue(path+'/regions/'+current.id,'parent cycle')
      trail.add(current.id)
      if(current.parentId && !regions.has(current.parentId)) issue(path+'/regions/'+current.id,'missing parent')
      current=regions.get(current.parentId)
    }
    for(const id of trail) done.add(id)
  }
}

export function verifyBlueprint(blueprint,definition,pack,readAnalysis,{complete=false}={}) {
  if(refKey(blueprint.product)!==refKey(pack.product)) issue('pack','product revision mismatch')
  const confirmedPages=new Map(definition.pages.map(page=>[page.id,page]))
  const groups=new Map(pack.pages.map(group=>[group.pageId,group]))
  const features=new Set(definition.features.map(feature=>feature.id))
  const selected=new Set()
  const gaps=[]
  const checkEvidence=(refs,group,path)=>{
    const allowed=new Set([...(group?.items??[]).map(entry=>refKey(entry.item)),...(group?.analyses??[]).map(refKey)])
    for(const ref of refs) if(!allowed.has(refKey(ref))) issue(path,'evidence is outside the page Pack or wrong revision: '+ref.id)
  }
  for(const choice of blueprint.decisions) {
    const path='decisions/'+choice.pageId
    if(!confirmedPages.has(choice.pageId)) issue(path,'unknown decision page')
    if(!choice.choice.trim()||!choice.rationale.trim()) issue(path,'decision requires choice and rationale')
    checkEvidence(choice.evidence,groups.get(choice.pageId),path)
  }
  for(const page of blueprint.pages) {
    const id=page.page.id,path='pages/'+id
    const source=confirmedPages.get(id)
    if(!source||source.revision!==page.page.revision||selected.has(id)) issue(path,'unknown, duplicate or mismatched PageDefinition revision')
    if(!source.role.trim()||source.featureIds.some(feature=>!features.has(feature))) issue(path,'unresolved page role or feature')
    selected.add(id)
    const group=groups.get(id)
    verifyRegions(page,path)
    if(!page.regions.length) gaps.push(path+': missing region proposal')
    if(!group?.items.length) gaps.push(path+': no authorized reference evidence')
    for(const gap of group?.gaps??[]) gaps.push(path+': '+gap)
    for(const region of page.regions) {
      if(!region.role.trim()) issue(path+'/regions/'+region.id,'empty region role')
      checkEvidence(region.evidence,group,path+'/regions/'+region.id)
      if(!region.evidence.length && !blueprint.decisions.some(d=>d.pageId===id && d.origin==='requirement' && d.choice.trim()===region.role)) {
        gaps.push(path+'/regions/'+region.id+': add evidence or a matching requirement decision')
        if(complete) issue(path+'/regions/'+region.id,'missing evidence or requirement decision')
      }
    }
    const viewports=new Set((group?.analyses??[]).map(ref=>readAnalysis(ref).viewport).filter(Boolean).map(view=>[view.width,view.height].join('x')))
    for(const [index,strategy] of page.breakpoints.entries()) {
      if(!strategy.condition.trim() || !strategy.change.trim()) issue(path+'/breakpoints/'+index,'empty strategy')
      if(strategy.origin==='observed' && viewports.size<2) issue(path+'/breakpoints/'+index,'observed strategy needs multiple recorded viewports')
    }
    if(viewports.size<2 && page.breakpoints.length) gaps.push(path+': responsive proposals await viewport evidence')
    if(complete && !page.regions.length) issue(path,'missing layout regions')
  }
  for(const edge of blueprint.navigation) {
    if(!selected.has(edge.from)||!selected.has(edge.to)||!edge.trigger.trim()) issue('navigation/'+edge.from+'/'+edge.to,'edge must link selected pages with a trigger')
  }
  for(const [id] of confirmedPages) if(!selected.has(id)) {
    if(complete) issue('pages/'+id,'page coverage is incomplete')
    gaps.push('pages/'+id+': missing layout proposal')
  }
  if(complete && !selected.size) issue('pages','no page layouts were submitted')
  return [...new Set([...blueprint.openQuestions,...gaps])]
}
