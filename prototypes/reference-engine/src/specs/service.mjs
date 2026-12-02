import { createHash, randomUUID } from 'node:crypto'
import { readFileSync,readdirSync } from 'node:fs'
import { validateContract,validateOperationOutput } from '../contracts.mjs'
import { canonicalJson } from '../jobs/storage.mjs'
import { checked, fail, refKey, scopeKey } from '../packs/storage.mjs'
import { transaction } from '../sources/registry.mjs'

export const specOperations=new Set(['spec_save','spec_get','spec_list','validation_record','spec_export'])
const ref=value=>({id:value.id,revision:value.revision})
const hash=value=>createHash('sha256').update(canonicalJson(value,'spec')).digest('hex')
const packageVersion=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8')).version
function fingerprint(directory,hash) {
  for(const entry of readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:Number(a.name>b.name))) {
    hash.update(entry.name)
    if(entry.isDirectory()) fingerprint(new URL(entry.name+'/',directory),hash)
    else if(entry.isFile()) hash.update(readFileSync(new URL(entry.name,directory)))
  }
}
const buildHash=createHash('sha256')
for(const section of ['src/','storage/','contracts/']) fingerprint(new URL('../../'+section,import.meta.url),buildHash)
buildHash.update(readFileSync(new URL('../../package-lock.json',import.meta.url)))
const engineVersion=packageVersion+'+build.'+buildHash.digest('hex')

export function createSpecService(db,{projects,blueprints,validator,now}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS e60_specs (
      workspace_id TEXT NOT NULL,project_id TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL,
      body TEXT NOT NULL CHECK(json_valid(body)),PRIMARY KEY(workspace_id,project_id,id,revision)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS e60_records (
      workspace_id TEXT NOT NULL,project_id TEXT NOT NULL,id TEXT NOT NULL,
      body TEXT NOT NULL CHECK(json_valid(body)),PRIMARY KEY(workspace_id,project_id,id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS e60_receipts (
      workspace_id TEXT NOT NULL, project_id TEXT NOT NULL, owner_id TEXT NOT NULL, operation TEXT NOT NULL,
      key TEXT NOT NULL,digest TEXT NOT NULL,body TEXT NOT NULL CHECK(json_valid(body)),
      PRIMARY KEY(workspace_id,project_id,owner_id,operation,key)
    ) STRICT;`)
  const insert=db.prepare('INSERT INTO e60_specs VALUES(?,?,?,?,?)')
  const saveRecord=db.prepare('INSERT INTO e60_records VALUES(?,?,?,?)')
  const findRecord=db.prepare('SELECT body FROM e60_records WHERE workspace_id=? AND project_id=? AND id=?')
  const exact=db.prepare('SELECT body FROM e60_specs WHERE workspace_id=? AND project_id=? AND id=? AND revision=?')
  const latest=db.prepare('SELECT revision FROM e60_specs WHERE workspace_id=? AND project_id=? AND id=? ORDER BY revision DESC LIMIT 1')
  const list=db.prepare(`SELECT id,revision FROM e60_specs WHERE workspace_id=? AND project_id=?
    AND json_extract(body,'$.blueprintRef.id')=? AND json_extract(body,'$.blueprintRef.revision')=? ORDER BY id,revision`)
  const readReceipt=db.prepare('SELECT digest,body FROM e60_receipts WHERE workspace_id=? AND project_id=? AND owner_id=? AND operation=? AND key=?')
  const saveReceipt=db.prepare('INSERT INTO e60_receipts VALUES(?,?,?,?,?,?,?)')
  function approved(scope,blueprintRef) {
    const current=blueprints.getInTransaction(scope,blueprintRef,true)
    if(current.status!=='approved') fail('conflict','Implementation specs require an approved blueprint')
  }
  function get(scope,reference) {
    const row=exact.get(...scopeKey(scope),reference.id,reference.revision)
    if(!row) fail('not_found','Implementation spec revision not found')
    const spec=JSON.parse(String(row.body))
    approved(scope,spec.blueprintRef)
    return spec
  }
  function checkHead(scope,spec) {
    if(latest.get(...scopeKey(scope),spec.id)?.revision!==spec.revision) fail('conflict','Implementation spec revision changed')
  }
  function save(scope,value) {
    validateContract('DesignImplementationSpec',value)
    insert.run(...scopeKey(scope),value.id,value.revision,JSON.stringify(value))
    return value
  }

  function validate(input) {
    checked('composition_validate',input)
    if(!validator?.run || !validator.manifest) fail('unsupported_version','No trusted Composition Validator is configured')
    const output=validateOperationOutput('composition_validate',validator.run(input))
    const release=validator.manifest
    if(output.validatorVersion!==release.validatorVersion || input.themeVersion!==release.themeVersion
      || !release.ruleVersions.includes(input.ruleVersion) || !/^[a-f0-9]{64}$/.test(release.artifactSha256)) {
      fail('unsupported_version','The running validator build does not match its trusted release')
    }
    return output
  }

  function execute(operation,input,scope,{idempotencyKey=undefined}={}) {
    checked(operation,input)
    const writing=operation==='spec_save'||operation==='validation_record'
    return transaction(db,()=>{
      projects.assertProjectAccess(scope,{write:writing})
      if(operation==='spec_get') return validateOperationOutput(operation,get(scope,input))
      if(operation==='spec_list') {
        approved(scope,input.blueprintRef)
        return validateOperationOutput(operation,{versions:list.all(...scopeKey(scope),input.blueprintRef.id,input.blueprintRef.revision)
          .map(row=>({id:String(row.id),revision:Number(row.revision)}))})
      }
      if(operation==='spec_export') {
        const spec=get(scope,input.specRef)
        if(spec.status!=='validated'||!spec.validationRecord) fail('validation_failed','Only a validated implementation spec can be exported')
        const row=findRecord.get(...scopeKey(scope),spec.validationRecord.id)
        const record=row&&validateContract('ValidationRecord',JSON.parse(String(row.body)))
        if(!record?.valid || refKey(record.specRef)!==refKey(spec)) fail('validation_failed','Validation record is missing or unsuccessful')
        const json=JSON.stringify({spec,record},null,2)
        if(input.format==='markdown') {
          let length=3
          for (const match of json.matchAll(/`+/g)) length=Math.max(length,match[0].length+1)
          const fence='`'.repeat(length)
          return validateOperationOutput(operation,{specRef:ref(spec),mediaType:'text/markdown',
            content:`# Design implementation specification\n\n${fence}json\n${json}\n${fence}\n`})
        }
        return validateOperationOutput(operation,{specRef:ref(spec),mediaType:'application/json',content:json})
      }
      const key=[...scopeKey(scope),scope.ownerId,operation,idempotencyKey]
      const digest=hash(input)
      if(idempotencyKey!==undefined) {
        if(typeof idempotencyKey!=='string'||!idempotencyKey) fail('invalid_input','Invalid idempotency key')
        const prior=readReceipt.get(...key)
        if(prior) {
          if(prior.digest!==digest) fail('conflict','Idempotency key belongs to a different request')
          const previous=JSON.parse(String(prior.body))
          get(scope,operation==='spec_save'?previous:previous.spec)
          return validateOperationOutput(operation,previous)
        }
      }
      let result
      if(operation==='spec_save') {
        const {previous,...data}=input
        approved(scope,data.blueprintRef)
        let revision=1,id=randomUUID()
        if(previous) {
          const old=get(scope,previous)
          checkHead(scope,old)
          if(refKey(old.blueprintRef)!==refKey(data.blueprintRef)) fail('conflict','Create a new spec for another blueprint')
          revision=old.revision+1
          id=old.id
        }
        result=save(scope,{...data,id,revision,status:'draft',createdAt:new Date(now()).toISOString()})
      } else {
        const old=get(scope,input.specRef)
        checkHead(scope,old)
        const {themeVersion,ruleVersion,nodes,blueprintRef}=old
        const actual=validate({themeVersion,ruleVersion,nodes})
        const createdAt=new Date(now()).toISOString()
        const record=validateContract('ValidationRecord',{
          ...actual,id:randomUUID(),revision:1,status:'recorded',themeVersion,ruleVersion,nodes,blueprintRef,
          specRef:{id:old.id,revision:old.revision+1},engineVersion,executedAt:createdAt,
        })
        const blocking=record.diagnostics.some(item=>item.severity==='needsReview'||item.severity==='error')||old.mappingGaps.length>0
        const spec=save(scope,{...old,status:record.valid&&!blocking?'validated':'draft',revision:old.revision+1,
          validationRecord:ref(record),createdAt})
        saveRecord.run(...scopeKey(scope),record.id,JSON.stringify(record))
        result={record,spec}
      }
      validateOperationOutput(operation,result)
      if(idempotencyKey!==undefined) saveReceipt.run(...key,digest,JSON.stringify(result))
      return result
    },writing)
  }
  return {execute,validate}
}
