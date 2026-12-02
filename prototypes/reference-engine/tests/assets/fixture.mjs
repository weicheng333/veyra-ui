import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { openLocalEngine } from '../../src/api/local.mjs'

export const realPng=readFileSync(new URL('./smoked-select.png',import.meta.url))
export const evidence=actions=>({kind:'user_declaration',evidenceRef:'fixture-evidence',statement:'Local test evidence',declaredUses:actions})
export const all=['link','inspect','cache','sendToHost']
export const importImage=(sourceId='upload',actions=all)=>({origin:{sourceId,declaredMime:'image/png',upload:realPng.toString('base64')},rightsEvidence:evidence(actions)})
export const manifest={
  provider:'fixture',supportedActions:['fetch','inspect'],authentication:'fixture',scopes:[],
  resourceTypes:['image','design'],rateLimits:{policy:'fixture'},supportedFormats:['image/png','application/json'],
  rightsCapabilities:all,
}
export const ownerId='phase4-fixture'
export function open(dbFile,ports={}) {
  return openLocalEngine(dbFile,{
    ownerId,resolveOwner:()=>ownerId,provePresence:async()=>true,
    authorizeConnector:()=>true,authorizeUse:()=>true,
    resolveEvidence:({evidence:proof})=>({actions:proof.declaredUses,basis:'Scoped test proof'}),...ports,
  })
}
export function fixture(t,ports={}) {
  const root=mkdtempSync(join(tmpdir(),'veyrui-phase4-'))
  const path=join(root,'engine.sqlite')
  const engine=open(path,ports)
  t.after(()=>{engine.close();rmSync(root,{recursive:true,force:true})})
  const workspaceId=engine.execute('workspace_create',{name:'Assets workspace'}).id
  const project=()=>engine.execute('project_create',{workspaceId,name:'Fixture'}).id
  const scope={workspaceId,projectId:project()}, other={workspaceId,projectId:project()}
  for(const [id,channel] of [['upload','file'],['external','api']]) {
    engine.registerSource(scope,{id,channel,manifest})
    engine.setSourceStatus(scope,id,'enabled',1)
    engine.grantSource(scope,id,true,0)
  }
  return { engine,path,scope,other }
}
