import {readFile} from 'node:fs/promises'
import {checked,fail} from '../packs/storage.mjs'
import {validateOperationOutput} from '../contracts.mjs'

export const themeOperations=new Set(['theme_get','component_get','rules_get','theme_package'])
export async function loadThemeMetadata(path,validator) {
  const metadata=JSON.parse(await readFile(path,'utf8'))
  return (operation,input)=>{
    checked(operation,input)
    const version=input.theme+'@'+input.version
    if(metadata.theme.themeVersion!==version) fail('unsupported_version','Theme release is unavailable')
    let result
    switch(operation) {
      case 'theme_get': result=metadata.theme;break
      case 'component_get': result=metadata.components.find(entry=>entry.component.id===input.id)?.component;break
      case 'rules_get': result=validator?.rules(version,input.scope??metadata.theme.ruleVersion);break
      case 'theme_package': result=metadata.packages[input.adapter??'native-css']; break
    }
    if(!result) fail('not_found','Theme resource is unavailable')
    return validateOperationOutput(operation,structuredClone(result))
  }
}
