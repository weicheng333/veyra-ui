import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'

const contents = readFileSync(new URL('../contracts/v1.schema.json', import.meta.url), 'utf8')
const registry = JSON.parse(contents)
export const registryId = registry.$id
export const registrySha256 = createHash('sha256').update(contents).digest('hex')
const provenance = JSON.parse(readFileSync(new URL('../contracts/v1.source.json', import.meta.url), 'utf8'))

if (provenance.registryId !== registryId || provenance.sha256 !== registrySha256) {
  throw new Error('Generated contract and its provenance differ')
}

// The reviewed alternatives and conditionals reuse declarations on the enclosing schema.
const ajv = new Ajv2020({
  allErrors: true,
  ownProperties: true,
  strict: true,
  strictRequired: false,
  strictTypes: false,
})
addFormats(ajv)
ajv.addSchema(registry)

const validators = new Map()
for (const name of Object.keys(registry.$defs)) {
  const validator = ajv.getSchema(`${registryId}#/$defs/${name}`)
  if (!validator) throw new Error(`Cannot compile contract definition ${name}`)
  validators.set(name, validator)
}

export const definitionNames = Object.freeze([...validators.keys()])
export const operationNames = Object.freeze(
  definitionNames.filter(name => name.endsWith('_Input')).map(name => name.slice(0, -6)),
)

export class ContractError extends Error {
  constructor(code, message, issues = []) {
    super(message)
    this.name = 'ContractError'
    this.code = code
    this.issues = issues
  }
}

export function validateContract(name, value, version = registryId) {
  if (version !== registryId) {
    throw new ContractError('UNSUPPORTED_REGISTRY', `Unsupported registry ${version}`)
  }
  const validator = validators.get(name)
  if (!validator) throw new ContractError('UNKNOWN_DEFINITION', `Unknown definition ${name}`)
  if (!validator(value)) {
    throw new ContractError('INVALID_PAYLOAD', `Invalid ${name} payload`, validator.errors)
  }
  return value
}

export function validateOperationInput(operation, input, version) {
  return validateContract(`${operation}_Input`, input, version)
}

export function validateOperationOutput(operation, output, version) {
  return validateContract(`${operation}_Output`, output, version)
}
