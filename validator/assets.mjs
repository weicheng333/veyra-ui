import { readFileSync } from 'node:fs'
import { buildFingerprint, ruleFiles } from './fingerprint.mjs'

const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const themeRoot = '../packages/theme-flat-glass/components/'

export const profile = readJson('./theme-profile.json')
export const build = readJson('./build-info.json')
export const metadata = readJson(themeRoot + 'metadata.json')
export const ruleData = ruleFiles.map(file => readJson(themeRoot + file))
export const { sha256 } = buildFingerprint()
