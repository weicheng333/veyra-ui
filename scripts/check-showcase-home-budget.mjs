import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const dist = process.argv[2]
if (!dist) throw new Error('Usage: node check-showcase-home-budget.mjs <vite-output-dir>')
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'))
// Static-graph regression budgets; runtime and field metrics are separate.
const routes = [
  { route: '/', entries: ['src/views/LandingPage.vue'], limits: { jsGzipBytes: 160_000, cssGzipBytes: 32_000, requests: 24 } },
  { route: '/themes', entries: ['src/views/ThemeCatalog.vue', 'src/components/SiteShell.vue'], limits: { jsGzipBytes: 165_000, cssGzipBytes: 32_000, requests: 30 } },
  // Initial directory only; browser measurements cover lazy demo requests and fonts separately.
  { route: '/themes/soft-relief/components?section=components', entries: ['src/views/SoftReliefKit.vue'], limits: { jsGzipBytes: 260_000, cssGzipBytes: 48_000, requests: 33 } },
]

for (const { route, entries, limits } of routes) {
  const visited = new Set()
  const js = new Set()
  const css = new Set()

  function visit(key) {
    if (visited.has(key)) return
    visited.add(key)
    const chunk = manifest[key]
    if (!chunk) throw new Error(`Missing manifest entry: ${key}`)
    if (chunk.file.endsWith('.js')) js.add(chunk.file)
    for (const file of chunk.css ?? []) css.add(file)
    for (const dependency of chunk.imports ?? []) visit(dependency)
  }

  visit('index.html')
  entries.forEach(visit)
  const size = files => [...files].reduce((total, file) => total + gzipSync(readFileSync(join(dist, file))).length, 0)
  const actual = { jsGzipBytes: size(js), cssGzipBytes: size(css), requests: js.size + css.size }
  const failures = Object.entries(limits).filter(([metric, limit]) => actual[metric] > limit)
  console.log(`${route} static budget: ${JSON.stringify(actual)}`)
  if (failures.length) {
    for (const [metric, limit] of failures) console.error(`FAIL ${route} ${metric}: ${actual[metric]} > ${limit}`)
    process.exitCode = 1
  } else {
    console.log(`PASS ${route} static budget`)
  }
}
