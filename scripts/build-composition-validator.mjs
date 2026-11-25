import { readFileSync, writeFileSync } from 'node:fs'
import { buildFingerprint, ruleFiles } from '../validator/fingerprint.mjs'

const root = new URL('../', import.meta.url)
const path = name => new URL(name, root)
const readJson = name => JSON.parse(readFileSync(path(name), 'utf8'))
const theme = 'packages/theme-flat-glass/components/'
const profile = readJson('validator/theme-profile.json')
const { sha256, dependencies } = buildFingerprint()
const manifest = {
  validatorVersion: `0.1.0+build.${sha256}`,
  sha256,
  themeVersion: profile.themeVersion,
  activeRuleVersion: profile.activeRuleVersion,
  ruleVersions: ruleFiles.map(name => readJson(theme + name).ruleVersion),
  dependencies,
}
const target = path('validator/build-info.json')
const contents = JSON.stringify(manifest, null, 2) + '\n'
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== contents) throw new Error('Composition validator build information is stale')
} else {
  writeFileSync(target, contents)
}
console.log(manifest.validatorVersion)
