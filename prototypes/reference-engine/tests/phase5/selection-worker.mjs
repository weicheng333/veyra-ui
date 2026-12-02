import {DatabaseSync} from 'node:sqlite'
import {writeSync} from 'node:fs'
import {open} from '../assets/fixture.mjs'
const prepare=DatabaseSync.prototype.prepare
DatabaseSync.prototype.prepare=function(sql) {
  const stmt=prepare.call(this,sql)
  if(process.argv[5]==='replay' && sql.includes('UPDATE e25_owner_confirmations SET consumed_at')) {
    const run=stmt.run.bind(stmt)
    stmt.run=(...args)=>{
      const first=run(...args), second=run(...args)
      writeSync(1,JSON.stringify({first:Number(first.changes),second:Number(second.changes)})+'\n')
      return first
    }
  }
  if(process.argv[5]!=='replay' && sql.startsWith('INSERT INTO e52_current')) {
    const run=stmt.run.bind(stmt)
    stmt.run=(...args)=>{
      const result=run(...args)
      writeSync(1,'pointer updated before commit')
      process.kill(process.pid,'SIGKILL')
      return result
    }
  }
  return stmt
}
const [,,path,scope,target,mode]=process.argv
const engine=open(path)
await engine.manage('blueprint_set_current',{blueprintRef:JSON.parse(target),expectedProjectRevision:2},{idempotencyKey:mode==='replay'?'token-test':'killed'},JSON.parse(scope))
engine.close()
