import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const registryId = 'urn:veyrui:v1:contracts'
const schemaPath = 'contracts/v1.schema.json'
const schemaFile = new URL('../' + schemaPath, import.meta.url)
const sourceFile = new URL('../contracts/v1.source.json', import.meta.url)
const { values } = parseArgs({
  options: { source: { type: 'string' }, check: { type: 'boolean' } },
})
const source = values.source ?? schemaFile
const contents = readFileSync(source, 'utf8')
const registry = JSON.parse(contents)
if (
  registry.$id !== registryId ||
  registry.$schema !== 'https://json-schema.org/draft/2020-12/schema' ||
  !registry.$defs
) {
  throw new Error('Expected the approved V1 JSON Schema 2020-12 registry')
}

const names = Object.keys(registry.$defs)
const suffixes = /_(Input|Output)$/
const operations = new Set(names.filter(name => suffixes.test(name)).map(name => name.replace(suffixes, '')))
for (const operation of operations) {
  if (!names.includes(`${operation}_Input`) || !names.includes(`${operation}_Output`)) {
    throw new Error(`Incomplete operation pair: ${operation}`)
  }
}

const provenance = {
  schema: schemaPath,
  registryId,
  sha256: createHash('sha256').update(contents).digest('hex'),
  definitions: names.length,
  operations: operations.size,
}

/** @type {[URL, string][]} */
const outputs = [
  [schemaFile, contents],
  [sourceFile, JSON.stringify(provenance, null, 2) + '\n'],
]
for (const [path, generated] of outputs) {
  if (values.check) {
    if (readFileSync(path, 'utf8') !== generated) {
      throw new Error(`Stale generated contract: ${path.pathname}`)
    }
  } else {
    writeFileSync(path, generated)
  }
}

console.log(`${values.check ? 'Verified' : 'Generated'} ${registryId}: ${names.length} definitions, ${operations.size} operations`)
