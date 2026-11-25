import { readFileSync } from 'node:fs'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const schemaUrl = new URL('../prototypes/reference-engine/contracts/v1.schema.json', import.meta.url)
export const registry = JSON.parse(readFileSync(schemaUrl, 'utf8'))
if (registry.$id !== 'urn:veyrui:v1:contracts' || registry.$schema !== 'https://json-schema.org/draft/2020-12/schema') {
  throw new Error('Unexpected V1 shared Schema registry identifier or dialect')
}

// The registry uses constraints in subschemas whose type and properties are declared elsewhere.
const ajv = new Ajv2020({
  allErrors: true,
  ownProperties: true,
  strict: true,
  strictTypes: false,
  strictRequired: false,
})
addFormats(ajv)
ajv.addSchema(registry)

export function validateContract(name, value) {
  if (!Object.hasOwn(registry.$defs, name)) throw new Error(`Unknown contract: ${name}`)
  const validate = ajv.getSchema(`${registry.$id}#/$defs/${name}`)
  if (!validate(value)) {
    throw Object.assign(new Error(`${name}: ${ajv.errorsText(validate.errors)}`), { issues: validate.errors })
  }
  return value
}
