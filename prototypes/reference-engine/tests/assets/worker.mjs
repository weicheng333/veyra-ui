import { writeSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import {importImage,open} from './fixture.mjs'

if(process.argv[4]==='before-commit') {
  const original=DatabaseSync.prototype.prepare
  DatabaseSync.prototype.prepare=function(sql) {
    const statement=original.call(this,sql)
    if(sql.startsWith('UPDATE e40_assets SET body=')) {
      const run=statement.run.bind(statement)
      statement.run=(...args)=>{
        const result=run(...args)
        writeSync(1,'asset and decision inserted inside transaction')
        process.kill(process.pid,'SIGKILL')
        return result
      }
    }
    return statement
  }
}
const engine=open(process.argv[2])
const asset=await engine.execute('asset_import',importImage(),JSON.parse(process.argv[3]))
writeSync(1,JSON.stringify(asset))
process.kill(process.pid,'SIGKILL')
