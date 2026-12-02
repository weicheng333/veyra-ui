import { mkdir,mkdtemp,writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join,resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { setup,proposal,ref } from '../../reference-engine/tests/phase5/fixture.mjs'
import { loadValidatorRelease } from '../../reference-engine/src/specs/validator.mjs'

const root=fileURLToPath(new URL('../../../',import.meta.url))
const output=process.argv[2] ? resolve(process.argv[2]) : await mkdtemp(join(tmpdir(),'veyrui-replay-'))
await mkdir(output,{recursive:true})
execFileSync(process.execPath,['scripts/build-validator-release.mjs'],{cwd:root})
const packageRoot=join(root,'packages/theme-flat-glass')
const validator=await loadValidatorRelease(join(packageRoot,'validator/release.json'),join(packageRoot,'dist/composition-validator.mjs'))

for(const [domain,source] of [['music','music'],['finance','finance']]) {
  const cleanup=[]
  try {
    const demo=await setup({after:callback=>cleanup.push(callback)},domain,{validator})
    const input=proposal(demo)
    const draft=demo.run('blueprint_generate',input)
    const validated=demo.run('blueprint_validate',{blueprintRef:ref(draft)})
    const approved=await demo.engine.manage('blueprint_approve',{blueprintRef:ref(validated)},{},demo.scope)
    const themeVersion='flat-glass@0.3.0'
    const nodes=approved.pages.flatMap((page,index)=>page.regions.map(region=>({
      id:page.page.id+'-'+region.id,
      role:index===0?'card':'content',
      material:index===0?'glass':'surface',
      state:'default',themeVersion,adapter:'native-css',mountContext:'inline',
    })))
    const draftSpec=demo.run('spec_save',{
      blueprintRef:ref(approved),themeVersion,ruleVersion:'proposal-2',adapterVersion:'native-css@0.3.0',
      nodes,mappingGaps:[],implementationNotes:['Original sample data; static HTML, CSS and browser JavaScript'],
    })
    const {spec}=demo.run('validation_record',{specRef:ref(draftSpec)})
    const exported=demo.run('spec_export',{format:'json',specRef:ref(spec)})
    const trace={
      verification:'Local replay with a synthetic Owner presence port and authorized local test image',
      source:`prototypes/design-agent/examples/${source}/index.html`,
      definitions:demo.run('definitions_get',{productId:approved.product.id,revision:approved.product.revision}),
      pack:demo.run('pack_get',approved.pack),
      blueprint:approved,
      ...JSON.parse(exported.content),
    }
    await writeFile(join(output,domain+'-trace.json'),JSON.stringify(trace,null,2)+'\n')
    console.log(join(output,domain+'-trace.json'),trace.spec.status,trace.record.validatorVersion)
  } finally {for(const close of cleanup.reverse()) close()}
}
