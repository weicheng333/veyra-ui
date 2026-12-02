import {open} from '../assets/fixture.mjs'
const [,,path,scope,input]=process.argv
const engine=open(path)
try {
  const value=engine.execute('pack_page_update',JSON.parse(input),JSON.parse(scope))
  console.log(JSON.stringify({revision:value.revision}))
} catch(error) {
  if(error.code!=='conflict') throw error
  console.log(JSON.stringify({code:error.code}))
} finally {engine.close()}
