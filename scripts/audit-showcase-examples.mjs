// Validate the runnable example corpus and copied Quick Start strings against installed exports.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import vm from 'node:vm'
const root=process.env.VEYRA_AUDIT_ROOT || process.cwd()
const require=createRequire(path.resolve('apps/showcase/package.json'))
const { parse, compileTemplate }=require('vue/compiler-sfc')
const ts=require('typescript')
const errors=[],stats={official:0,custom:0,quickStart:0,resourceOnly:0,displaySourceFiles:0,literalCodeImports:0,dynamicFragments:0}
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]).filter(f=>f.endsWith('.vue'))
const cache=new Map()
function resolveImport(name) {
 try { return require.resolve(name) } catch(error) {
  if(!name.startsWith('@veyra-ui/effects'))throw error
  const dir=path.resolve('packages/effects')
  const pkg=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8'))
  const key=name==='@veyra-ui/effects'?'.':'./'+name.slice('@veyra-ui/effects/'.length)
  const target=pkg.exports[key]
  const file=typeof target==='string'?target:target?.import??target?.default
  if(!file||!fs.existsSync(path.join(dir,file)))throw error
  return path.join(dir,file)
 }
}

async function checkImports(code,file) {
 const ast=ts.createSourceFile(file+'.ts',code,ts.ScriptTarget.Latest,true)
 for(const node of ast.statements){
  if(!ts.isImportDeclaration(node))continue
  const name=node.moduleSpecifier.text
  if(!name.startsWith('@veyra-ui/') && !name.startsWith('@element-plus/'))continue
  let resolved
  try{resolved=resolveImport(name)}catch(e){errors.push(file+': unresolved '+name);continue}
  if(name.endsWith('.css')||!node.importClause)continue
  let mod=cache.get(name)
  if(!mod){try{mod=await import(pathToFileURL(resolved).href);mod={...(mod.default??{}),...mod};cache.set(name,mod)}catch(e){errors.push(file+': import failed '+name+': '+e.message);continue}}
  const clause=node.importClause
  if(clause.isTypeOnly)continue
  if(clause.name&&!('default' in mod))errors.push(file+': missing default export '+name)
  for(const item of clause.namedBindings?.elements??[]){
   if(item.isTypeOnly)continue
   const symbol=item.propertyName?.text??item.name.text
   if(!(symbol in mod))errors.push(file+': missing export '+name+':'+symbol)
  }
 }
}
async function checkVue(code,file,official=false){
 const {descriptor,errors:parseErrors}=parse(code,{filename:file})
 for(const error of parseErrors)errors.push(file+': '+String(error))
 if(descriptor.template){
  const result=compileTemplate({source:descriptor.template.content,filename:file,id:'audit',compilerOptions:{expressionPlugins:['typescript']}})
  for(const e of result.errors)errors.push(file+': '+String(e))
  if(official&&/<\/?el-[a-z]/.test(descriptor.template.content))errors.push(file+': native Element Plus tag')
 }
 await checkImports((descriptor.script?.content??'')+'\n'+(descriptor.scriptSetup?.content??''),file)
}
for(const kind of ['official/generated','examples']){
 const dir=path.join(root,'apps/showcase/src/components',kind)
 for(const file of walk(fs.existsSync(dir)?dir:path.join(process.cwd(),'apps/showcase/src/components',kind))){
  // BasicSearch is no longer imported by any running example; explicitly retain audit visibility.
  if(file.endsWith('/BasicSearch.vue'))continue
  stats[kind==='examples'?'custom':'official']++
  await checkVue(fs.readFileSync(file,'utf8'),file,kind!=='examples')
 }
}
const literalSnippets=[]
// Audit import paths inside displayed literal code strings too (foundations, materials, scenes).
for(const file of walk(path.join(process.cwd(),'apps/showcase/src'))){
 if(file.includes('/official/')||file.includes('/examples/'))continue
 const desc=parse(fs.readFileSync(file,'utf8'),{filename:file}).descriptor
 const ast=ts.createSourceFile(file+'.ts',(desc.script?.content??'')+'\n'+(desc.scriptSetup?.content??''),ts.ScriptTarget.Latest,true)
 let counted=false
 const visit=node=>{
  if(ts.isTemplateExpression(node)&&node.getText(ast).includes('@veyra-ui/'))stats.dynamicFragments++
  if(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node)){
   const value=node.text
   if(value.includes('@veyra-ui/')&&(value.includes('import ')||value.includes('from '))){
    if(!counted){stats.displaySourceFiles++;counted=true}
    literalSnippets.push({value,file})
    for(const match of value.matchAll(/(?:from\s*|import\s*)['"](@veyra-ui\/[^'"]+)['"]/g)){
     if(match[1].includes('${'))continue
     stats.literalCodeImports++
     try{resolveImport(match[1])}catch{errors.push(file+': displayed unresolved import '+match[1])}
    }
   }
  }
  ts.forEachChild(node,visit)
 }
 visit(ast)
}
for(const {value,file} of literalSnippets){
 const desc=value.includes('<script')?parse(value).descriptor:null
 await checkImports(desc?(desc.script?.content??'')+'\n'+(desc.scriptSetup?.content??''):value,file+'/displayed')
}
const quick=fs.readFileSync(path.join(root,'apps/showcase/src/components/ThemeQuickStart.vue'),'utf8')
if(/dataset\.palette|data-palette/.test(quick))errors.push('Quick Start: legacy palette selector')
if(/embeds @veyra-ui\/effects|直接内置 @veyra-ui\/effects/.test(quick))errors.push('Quick Start: incorrect effects packaging claim')
const descriptor=parse(quick).descriptor
const ast=ts.createSourceFile('quick.ts',descriptor.scriptSetup.content,ts.ScriptTarget.Latest,true)
let initializer
for(const statement of ast.statements)if(ts.isVariableStatement(statement))for(const d of statement.declarationList.declarations)if(d.name.getText(ast)==='QUICK_BY_THEME')initializer=d.initializer.getText(ast)
const data=vm.runInNewContext('('+initializer+')')
for(const [theme,modes] of Object.entries(data)){
 for(const [mode,value] of Object.entries(modes)){
  await checkImports(value.imports,theme+'/'+mode+'/main')
  if(mode==='full'){
   stats.quickStart++
   if(!value.imports.includes('/style.css'))errors.push(theme+': missing unified stylesheet')
   if(!value.imports.includes('dataset.veyraTheme')||!value.imports.includes('dataset.theme'))errors.push(theme+': missing root initialization')
   if(!value.install.includes('pnpm add @veyra-ui/theme-'+theme))errors.push(theme+': invalid install')
   await checkVue(value.use,theme+'/quick/App.vue')
  }else{
   stats.resourceOnly++
   if(/<(?:button|input|select)\b/.test(value.use))errors.push(theme+': resource-only snippet pretending to be a component')
  }
 }
}
const legacyFragments=[]
for(const relative of ['apps/showcase/src/data/elementPlusCatalog.ts','apps/showcase/src/data/componentSamples.ts']){
 const ast=ts.createSourceFile(relative,fs.readFileSync(relative,'utf8'),ts.ScriptTarget.Latest,true)
 const visit=node=>{
  if(ts.isObjectLiteralExpression(node)){
   const props=new Map(node.properties.filter(ts.isPropertyAssignment).map(p=>[p.name.getText(ast),p.initializer]))
   const id=props.get('id'),code=props.get('epCode')??props.get('code')
   if(id&&code&&(ts.isStringLiteral(code)||ts.isNoSubstitutionTemplateLiteral(code))){
    if(!code.text.includes('<template>')||!code.text.includes('@veyra-ui/theme-'))legacyFragments.push({file:relative,id:id.text,reason:'Historical markup fragment, not a standalone imported SFC; must not be reported as a complete runnable example.'})
   }
  }
  ts.forEachChild(node,visit)
 }
 visit(ast)
}
const result={stats,errors,legacyFragments,limits:['Static syntax, template and actual export resolution; not per-case behavioral/visual validation.','593 upstream files are provenance references, not runnable VEYRUI examples.','Unused BasicSearch.vue excluded; dynamic fragments are covered by repository typecheck, not claimed standalone.']}
console.log(JSON.stringify(result,null,2))
if(errors.length)process.exitCode=1
