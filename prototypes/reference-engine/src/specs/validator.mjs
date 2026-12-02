import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

// This path is supplied by the trusted process launcher, never by an API caller.
export async function loadValidatorRelease(manifestPath,executablePath) {
  const manifest=JSON.parse(await readFile(manifestPath,'utf8'))
  const bytes=await readFile(executablePath)
  const sha=createHash('sha256').update(bytes).digest('hex')
  if(sha!==manifest.artifactSha256) throw new Error('Validator executable hash does not match its trusted manifest')
  // Execute the exact bytes verified above, avoiding a second file read.
  const runtime=await import('data:text/javascript;base64,'+bytes.toString('base64'))
  if(runtime.validatorVersion!==manifest.validatorVersion) throw new Error('Validator executable version mismatch at '+pathToFileURL(executablePath))
  return {manifest,run:runtime.validateComposition,rules:runtime.getCompositionRules}
}
