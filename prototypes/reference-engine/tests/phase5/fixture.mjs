import {fixture as base,importImage,evidence,all} from '../assets/fixture.mjs'
export const ref=({id,revision})=>({id,revision})
export async function setup(t,domain='music',ports={}) {
  const data=base(t,ports), {engine,scope}=data
  const labels=domain==='music'?['Player','Playlist','Queue']:['Assets','Quotes','Trades']
  const feature={id:'core',revision:1,productId:domain,status:'accepted',name:'Primary task',userTask:'Inspect and act',acceptance:[]}
  const pages=labels.map(label=>({id:label,revision:1,productId:domain,featureIds:['core'],role:label,platform:'web',status:'reviewed',tasks:[label]}))
  const product={id:domain,revision:1,status:'reviewed',brief:domain,domain,platforms:['web'],roles:['owner'],goals:[domain]}
  engine.execute('definitions_save',{expectedRevision:0,snapshot:{product,features:[feature],pages}},scope)
  const asset=await engine.execute('asset_import',importImage(),scope)
  const item=ref(engine.execute('reference_store',{assetRef:asset.id,sourceId:'upload',category:'screen',rightsEvidence:evidence(all)},scope))
  const analysis=ref(await engine.execute('reference_extract',{item,mode:'structure'},scope))
  const groups=labels.map(pageId=>({pageId,revision:1,queries:[pageId],items:[{item,applicability:'Evidence for '+pageId}],analyses:[analysis],gaps:[]}))
  return {...data,product:ref(product),groups,item,analysis,run:(op,input,options={})=>engine.execute(op,input,scope,options)}
}

export function proposal(data,{missing=false}={}) {
  const {groups,product,run}=data
  const pack=run('reference_pack',{product,pages:groups})
  const roles=product.id==='music'?['transport controls','track browser','next up reorder']:['net asset breakdown','market chart','transaction history']
  return {product,pack:ref(pack),pages:groups.slice(0,missing?2:3).map((group,index)=>({
    page:{id:group.pageId,revision:1},regions:[{id:'primary',role:roles[index],order:0,evidence:group.analyses}],
    breakpoints:[{condition:'narrow viewport',change:'stack supporting details',origin:'proposed'}],
  })),navigation:[{from:groups[0].pageId,to:groups[1].pageId,trigger:product.id==='music'?'browse tracks':'view quotes'}],
  decisions:groups.map((group,index)=>({pageId:group.pageId,choice:roles[index],rationale:'Derived from this page task',evidence:group.analyses,origin:'requirement'})),
  openQuestions:[]}
}
