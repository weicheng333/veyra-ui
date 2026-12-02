import { readFileSync, chmodSync, openSync, closeSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { businessError, openLocalEngine } from '../api/local.mjs'
import { ownerBlueprintOperations } from '../blueprints/lifecycle.mjs'
import { loadValidatorRelease } from '../specs/validator.mjs'
import { loadThemeMetadata } from '../specs/theme.mjs'

export function localCommand(engine, operation, envelope = {}) {
  const { input = {}, scope = {}, idempotencyKey = undefined } = envelope
  if (operation === 'workspace_delete' || operation === 'project_delete') return engine.manage(operation, input, { idempotencyKey })
  if (ownerBlueprintOperations.has(operation)) return engine.manage(operation,input,{idempotencyKey},scope)
  if (operation === 'recover') return engine.recover()
  return engine.execute(operation, input, scope, { idempotencyKey })
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [, , filename, operation, inputPath] = process.argv
  let engine
  try {
    if (!filename || !operation) throw new TypeError('Usage: node src/cli/main.mjs DATABASE OPERATION [REQUEST_JSON_FILE]')
    process.umask(0o077)
    closeSync(openSync(filename, 'a', 0o600))
    chmodSync(filename, 0o600)
    const manifest = process.env.VEYRUI_VALIDATOR_MANIFEST
    const executable = process.env.VEYRUI_VALIDATOR_EXECUTABLE
    if(Boolean(manifest)!==Boolean(executable)) throw new TypeError('Both trusted validator paths are required')
    const validator=manifest ? await loadValidatorRelease(manifest,executable) : undefined
    const metadata = process.env.VEYRUI_THEME_METADATA
    const theme = metadata ? await loadThemeMetadata(metadata,validator) : undefined
    engine = openLocalEngine(filename,{validator,theme})
    const envelope = inputPath ? JSON.parse(readFileSync(inputPath, 'utf8')) : {}
    const result = await localCommand(engine, operation, envelope)
    process.stdout.write(JSON.stringify(result) + '\n')
  } catch (error) {
    let output
    try { output = businessError(error) } catch { output = { message: error.message } }
    process.stderr.write(JSON.stringify(output) + '\n')
    process.exitCode = 1
  } finally {
    engine?.close()
  }
}
