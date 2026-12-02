import {createHash} from 'node:crypto'
import {canonicalJson} from '../jobs/storage.mjs'
import {validateOperationInput,validateOperationOutput} from '../contracts.mjs'
import {RightsError} from '../sources/registry.mjs'

export const scopeKey=scope=>[scope.workspaceId,scope.projectId]
export const refKey=ref=>JSON.stringify([ref.id,ref.revision])
const hash=value=>createHash('sha256').update(canonicalJson(value,'phase5')).digest('hex')
export const fail=(code,message)=>{throw new RightsError(code,message)}
export function checked(operation,input) {
  try {return validateOperationInput(operation,input)}
  catch {fail('invalid_input','Invalid '+operation+' request')}
}

export function openVersions(db,table) {
  // Table names are fixed internal constants.
  if(!['e50_packs','e51_blueprints'].includes(table)) throw new TypeError('Unknown snapshot table')
  db.exec(`CREATE TABLE IF NOT EXISTS ${table} (
    workspace_id TEXT NOT NULL,project_id TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL,
    body TEXT NOT NULL CHECK(json_valid(body)),PRIMARY KEY(workspace_id,project_id,id,revision)
  ) STRICT;
  CREATE TABLE IF NOT EXISTS e5_receipts (
    workspace_id TEXT NOT NULL,project_id TEXT NOT NULL,owner_id TEXT NOT NULL,operation TEXT NOT NULL,
    key TEXT NOT NULL,digest TEXT NOT NULL,id TEXT NOT NULL,revision INTEGER NOT NULL,
    PRIMARY KEY(workspace_id,project_id,owner_id,operation,key)
  ) STRICT`)
  const latest=db.prepare(`SELECT body FROM ${table} WHERE workspace_id=? AND project_id=? AND id=? ORDER BY revision DESC LIMIT 1`)
  const exact=db.prepare(`SELECT body FROM ${table} WHERE workspace_id=? AND project_id=? AND id=? AND revision=?`)
  const add=db.prepare(`INSERT INTO ${table} VALUES(?,?,?,?,?)`)
  const enumerate=db.prepare(`SELECT id,revision FROM ${table} WHERE workspace_id=? AND project_id=? ORDER BY id,revision`)
  const replay=db.prepare('SELECT digest,id,revision FROM e5_receipts WHERE workspace_id=? AND project_id=? AND owner_id=? AND operation=? AND key=?')
  const record=db.prepare('INSERT INTO e5_receipts VALUES(?,?,?,?,?,?,?,?)')
  return {
    get(scope,id,revision=undefined) {
      const key=[...scopeKey(scope),id]
      const row=revision===undefined?latest.get(...key):exact.get(...key,revision)
      if(!row) fail('not_found','Snapshot not found in this project')
      return JSON.parse(String(row.body))
    },
    list(scope) {return enumerate.all(...scopeKey(scope)).map(row=>({id:String(row.id),revision:Number(row.revision)}))},
    append(scope,value) {add.run(...scopeKey(scope),value.id,value.revision,JSON.stringify(value));return value},
    write(scope,operation,input,key,work,read) {
      if(key===undefined) return validateOperationOutput(operation,work())
      if(typeof key!=='string'||!key) fail('invalid_input','Invalid idempotency key')
      const partition=[...scopeKey(scope),scope.ownerId,operation,key]
      const digest=hash(input)
      const prior=replay.get(...partition)
      if(prior) {
        if(prior.digest!==digest) fail('conflict','Idempotency key belongs to another request')
        return validateOperationOutput(operation,read({id:String(prior.id),revision:Number(prior.revision)}))
      }
      const value=validateOperationOutput(operation,work())
      record.run(...partition,digest,value.id,value.revision)
      return value
    },
  }
}

export function definitionLookup(db) {
  const exact=db.prepare(`SELECT body FROM e21_definition_snapshots
    WHERE workspace_id=? AND project_id=? AND product_id=? AND revision=?`)
  return (scope,ref)=>{
    const row=exact.get(...scopeKey(scope),ref.id,ref.revision)
    if(!row) fail('not_found','Product snapshot not found in this project')
    return JSON.parse(String(row.body))
  }
}
