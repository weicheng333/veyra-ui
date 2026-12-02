import { openLocalEngine } from '../../reference-engine/src/api/local.mjs'
import { createGitHubConnector, manifest } from '../../reference-engine/src/connectors/github/index.mjs'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
const output = resolve(process.argv[2] ?? join(tmpdir(), 'veyrui-music-engine-search.json'))
mkdirSync(dirname(output), { recursive: true })
const log = []
const dir=mkdtempSync(join(tmpdir(), 'veyrui-music-live-'))
const connector=createGitHubConnector({
  authorize: (_scope, action) => ['search','inspect','link'].includes(action),
  timeoutMs: 12000,
  fetchImpl: async (url, options) => {
    try {
      const r=await fetch(url,options)
      log.push({url,status:r.status,at:new Date().toISOString(),githubRequestId:r.headers.get('x-github-request-id')})
      return r
    } catch(error) {log.push({url,error:String(error)});throw error}
  },
})
const engine=openLocalEngine(dir+'/engine.sqlite',{ownerId:'music-research',searchConnectors:[{sourceId:'github',connector,version:'live-1'}],authorizeConnector:()=>true})
const workspaceId=engine.execute('workspace_create',{name:'Music reference experiment'}).id
const scope={workspaceId,projectId:engine.execute('project_create',{workspaceId,name:'Music reference experiment'}).id}
engine.registerSource(scope,{id:'github',channel:'api',manifest})
engine.setSourceStatus(scope,'github','enabled',1)
engine.grantSource(scope,'github',true,0)
const items=[]
try {
  for(const [pageId,task] of [['Player','music player'],['Playlist','music playlist'],['Queue','music queue']]) {
    const request={pageId,task,platform:'web',requiredAction:'link',sources:['github']}
    const start=log.length
    try {
      const result=await engine.execute('reference_search',request,scope)
      const sourceMetadata=[]
      for(const candidate of result.items.slice(0,1)) {
        try {sourceMetadata.push(await engine.execute('reference_inspect',{...candidate.ref,action:'link'},scope))}
        catch(error){sourceMetadata.push({error:error.code,message:error.message})}
      }
      items.push({pageId,request,result,sourceMetadata,http:log.slice(start)})
    } catch(error){items.push({pageId,request,error:{code:error.code,message:error.message},http:log.slice(start)})}
    console.log(pageId, items.at(-1).result?.items.length,items.at(-1).result?.gaps??items.at(-1).error)
    writeFileSync(output,JSON.stringify({provider:'GitHub REST, anonymous',items},null,2)+'\n')
  }
} finally {engine.close()}
