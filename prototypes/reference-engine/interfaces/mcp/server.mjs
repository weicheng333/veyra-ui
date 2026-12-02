import {readFileSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {pathToFileURL} from 'node:url'
import {randomUUID} from 'node:crypto'
import {openLocalEngine,businessError} from '../../src/api/local.mjs'
import {validateOperationInput,validateOperationOutput} from '../../src/contracts.mjs'
import {loadThemeMetadata,themeOperations} from '../../src/specs/theme.mjs'
import {loadValidatorRelease} from '../../src/specs/validator.mjs'

const schema=JSON.parse(readFileSync(new URL('../../contracts/v1.schema.json',import.meta.url),'utf8'))
const protocol='2025-06-18'
export const names=Object.freeze([
  'definitions_save','definitions_get','reference_search','reference_inspect','reference_store',
  'reference_extract','reference_pack','blueprint_generate','theme_get','component_get','rules_get',
  'theme_package','composition_validate','asset_get','blueprint_get','blueprint_list',
  'blueprint_validate','spec_save','validation_record','spec_export',
])

function portable(name) {
  const defs={}
  function visit(key) {
    if(Object.hasOwn(defs,key)) return
    const value=structuredClone(schema.$defs[key])
    if(!value) throw new Error('Missing registry definition: '+key)
    defs[key]=value
    for(const match of JSON.stringify(value).matchAll(/"#\/\$defs\/([^"]+)"/g)) visit(match[1])
  }
  visit(name)
  const root=defs[name]
  return {$schema:schema.$schema,type:'object',...root,$defs:defs}
}
export const tools=names.map(name=>({name,inputSchema:portable(name+'_Input'),outputSchema:portable(name+'_Output')}))

function errorData(error) {
  try {return businessError(error)}
  catch {
    return {code:'validation_failed',message:'The local operation failed',requestId:randomUUID(),retryable:false}
  }
}

export function createMcpSession({engine,scope,theme,deliveryModes=[]}) {
  let initialized=false
  let ready=false
  const scopes=Object.freeze({...scope})
  return async function handle(request) {
    if(!request || request.jsonrpc!=='2.0' || typeof request.method!=='string') {
      return {jsonrpc:'2.0',id:request?.id??null,error:{code:-32600,message:'Invalid request'}}
    }
    const {id,method}=request
    const params=request.params??{}
    if(id===undefined) {
      if(method==='notifications/initialized'&&initialized) ready=true
      return undefined
    }
    const result=value=>({jsonrpc:'2.0',id,result:value})
    const reject=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}})
    if(method==='initialize') {
      if(initialized) return reject(-32600,'Session already initialized')
      initialized=true
      return result({protocolVersion:protocol,serverInfo:{name:'veyrui-local-engine',version:'0.1.0'},
        capabilities:{tools:{},...(deliveryModes.includes('resource')?{resources:{}}:{})}})
    }
    if(method==='ping') return result({})
    if(!ready) return reject(-32000,'Session has not finished initialization')
    if(method==='tools/list') return result({tools})
    if(deliveryModes.includes('resource')&&method==='resources/list') return result({resources:[]})
    if(deliveryModes.includes('resource')&&method==='resources/templates/list') return result({resourceTemplates:[]})
    if(method==='resources/read') {
      if(!deliveryModes.includes('resource')||typeof params.uri!=='string'||!params.uri.startsWith('urn:veyrui:delivery:')) {
        return reject(-32602,'Unsupported resource URI')
      }
      try {
        const delivery=await engine.execute('asset_redeem',{ticket:params.uri},scopes)
        return result({contents:[{uri:params.uri,mimeType:delivery.mime,blob:delivery.data}],
          _meta:{receipt:delivery.receipt,asset:delivery.asset,digest:delivery.digest}})
      } catch(error) {
        const failure=errorData(error)
        return {jsonrpc:'2.0',id,error:{code:-32002,message:failure.message,data:failure}}
      }
    }
    if(method!=='tools/call') return reject(-32601,'Method not found')
    if(!names.includes(params.name)) return reject(-32602,'Tool not available')
    const name=params.name
    let input=params.arguments??{}
    try {validateOperationInput(name,input)}
    catch {return result({isError:true,content:[{type:'text',text:JSON.stringify({
      code:'invalid_input',message:'Input does not match the shared contract',requestId:randomUUID(),retryable:false,
    })}]})}
    try {
      if(name==='asset_get') {
        const accepted=input.accepted.filter(mode=>deliveryModes.includes(mode))
        if(!accepted.length) throw Object.assign(new Error('No trusted host delivery mode is enabled'),{code:'delivery_unsupported'})
        input={...input,accepted}
      }
      if(themeOperations.has(name)&&!theme) throw Object.assign(new Error('No trusted theme release configured'),{code:'unsupported_version'})
      const output=validateOperationOutput(name,await (themeOperations.has(name)
        ? theme(name,input) : engine.execute(name,input,scopes)))
      const content=[]
      if(name==='asset_get' && output.mode==='inline') content.push({type:'image',mimeType:output.mime,data:output.data})
      else if(name==='asset_get' && output.mode==='resource') content.push({
        type:'resource_link',uri:output.uri,name:'Authorized design asset',mimeType:output.mime,
      })
      else content.push({type:'text',text:JSON.stringify(output)})
      return result({isError:false,structuredContent:output,content})
    } catch(error) {
      return result({isError:true,content:[{type:'text',text:JSON.stringify(errorData(error))}]})
    }
  }
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const [,,filename,workspaceId,projectId]=process.argv
  if(!filename||!workspaceId||!projectId) throw new Error('Expected a local DB and fixed workspace/project IDs')
  const manifest=process.env.VEYRUI_VALIDATOR_MANIFEST
  const executable=process.env.VEYRUI_VALIDATOR_EXECUTABLE
  const metadata=process.env.VEYRUI_THEME_METADATA
  if(Boolean(manifest)!==Boolean(executable)) throw new Error('Both trusted validator paths are required')
  const validator=manifest?await loadValidatorRelease(manifest,executable):undefined
  const theme=metadata?await loadThemeMetadata(metadata,validator):undefined
  const hostId=process.env.VEYRUI_MCP_HOST_ID
  if(!hostId) throw new Error('Owner launcher must supply a distinct host identity')
  const engine=openLocalEngine(filename,{hostId,validator})
  const handle=createMcpSession({engine,scope:{workspaceId,projectId},theme,
    deliveryModes:(process.env.VEYRUI_MCP_DELIVERY??'').split(',')})
  const lines=createInterface({input:process.stdin,crlfDelay:Infinity})
  try {
    for await(const line of lines) {
      let request
      try {request=JSON.parse(line)}
      catch {process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}})+'\n');continue}
      const reply=await handle(request)
      if(reply) process.stdout.write(JSON.stringify(reply)+'\n')
    }
  } finally {engine.close()}
}
