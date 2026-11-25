import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { registry } from '../scripts/shared-contracts.mjs'

const root = new URL('../', import.meta.url)
const require = createRequire(import.meta.url)
const theme = 'packages/theme-flat-glass/components/'

export const ruleFiles = Object.freeze(['composition-rules.json', 'composition-rules.proposal-2.json'])
const inputs = [
  ...ruleFiles.map(file => theme + file),
  theme + 'metadata.json',
  'scripts/shared-contracts.mjs',
  'validator/composition.mjs',
  'validator/assets.mjs',
  'scripts/build-validator-release.mjs',
  'validator/fingerprint.mjs',
  'validator/graph.mjs',
  'validator/predicate.mjs',
  'validator/theme-profile.json',
]

export function buildFingerprint() {
  const dependencies = Object.fromEntries(['ajv', 'ajv-formats', 'esbuild'].map(name => [name, require(`${name}/package.json`).version]))
  const hash = createHash('sha256')
  hash.update(JSON.stringify({ registry, dependencies }))
  for (const name of inputs) {
    const source = readFileSync(new URL(name, root), 'utf8').replaceAll('\r\n', '\n')
    hash.update(JSON.stringify([name, Buffer.byteLength(source)]))
    hash.update(source)
  }
  return { sha256: hash.digest('hex'), dependencies }
}
