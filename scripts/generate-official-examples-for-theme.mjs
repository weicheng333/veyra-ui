/**
 * Generates the 593 Element Plus official SFC examples for a given VEYRUI theme
 * using the checked-in `apps/showcase/src/components/official/upstream` cache.
 *
 * Usage:
 *   node scripts/generate-official-examples-for-theme.mjs <themeId>
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { transformOfficialExample } from './official-example-transform.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const themeId = process.argv[2]?.trim()

if (!themeId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(themeId)) {
  console.error('Usage: node scripts/generate-official-examples-for-theme.mjs <themeId>')
  process.exit(1)
}

const upstreamDir = join(root, 'apps/showcase/src/components/official/upstream')
const outDir = join(root, 'apps/showcase/src/components/official/generated', themeId)
if (!existsSync(upstreamDir)) {
  throw new Error('Missing apps/showcase/src/components/official/upstream cache.')
}

function walkVueFiles(dir, relBase = '') {
  const results = []
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const abs = join(dir, entry.name)
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      results.push(...walkVueFiles(abs, rel))
    } else if (entry.name.endsWith('.vue')) {
      results.push({ abs, rel })
    }
  }
  return results
}

rmSync(outDir, { recursive: true, force: true })
const files = walkVueFiles(upstreamDir)
for (const { abs, rel } of files) {
  const slug = rel.split('/')[0]
  const original = readFileSync(abs, 'utf8')
  const transformed = transformOfficialExample(original, slug, themeId)
  const target = join(outDir, rel)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, transformed)
}

console.log(`Generated ${files.length} official examples for @veyra-ui/theme-${themeId} in ${outDir}`)
