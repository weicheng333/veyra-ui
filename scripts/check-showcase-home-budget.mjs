import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const dist = process.argv[2]
if (!dist) throw new Error('Usage: node check-showcase-home-budget.mjs <vite-output-dir>')
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'))
// This view has a named virtual entry after Vue's SFC transform.
const flatGlassKit = Object.keys(manifest).find(key =>
  manifest[key].isDynamicEntry && manifest[key].name === 'ThemeComponents')
if (!flatGlassKit) throw new Error('Missing Flat Glass kit entry')
const softReliefKit = 'src/views/SoftReliefKit.vue'
const quickStart = 'src/components/ThemeQuickStart.vue'
// Static-graph regression budgets; runtime and field metrics are separate.
const routes = [
  { route: '/', entries: ['src/views/LandingPage.vue'], limits: { jsGzipBytes: 160_000, cssGzipBytes: 32_000, requests: 26 } },
  { route: '/themes', entries: ['src/views/ThemeCatalog.vue', 'src/components/SiteShell.vue'], limits: { jsGzipBytes: 165_000, cssGzipBytes: 32_000, requests: 30 } },
  // Initial directory only; browser measurements cover lazy demo requests and fonts separately.
  { route: '/themes/soft-relief/components?section=components', entries: [softReliefKit], limits: { jsGzipBytes: 210_000, cssGzipBytes: 48_000, requests: 36 } },
  { route: '/themes/flat-glass/components?section=components', entries: [flatGlassKit], limits: { jsGzipBytes: 220_000, cssGzipBytes: 44_000, requests: 38 } },
  { route: '/themes/flat-glass/components?section=materials', entries: [flatGlassKit, 'src/components/FlatGlassMaterials.vue'], limits: { jsGzipBytes: 250_000, cssGzipBytes: 47_000, requests: 57 } },
  { route: '/themes/flat-glass/components?section=foundations', entries: [flatGlassKit, 'src/components/FlatGlassFoundations.vue'], limits: { jsGzipBytes: 255_000, cssGzipBytes: 48_000, requests: 55 } },
  { route: '/themes/soft-relief/components?section=foundations', entries: [softReliefKit, 'src/components/SoftReliefFoundations.vue'], limits: { jsGzipBytes: 255_000, cssGzipBytes: 52_000, requests: 55 } },
  { route: '/themes/flat-glass/components?section=quick-start', entries: [flatGlassKit, quickStart], limits: { jsGzipBytes: 235_000, cssGzipBytes: 42_000, requests: 43 } },
  { route: '/themes/soft-relief/components?section=quick-start', entries: [softReliefKit, quickStart], limits: { jsGzipBytes: 230_000, cssGzipBytes: 46_000, requests: 44 } },
  { route: '/themes/flat-glass/templates/admin-console', entries: ['src/views/ThemeAdminTemplateView.vue'], limits: { jsGzipBytes: 145_000, cssGzipBytes: 33_000, requests: 24 } },
  { route: '/interaction-motion?tab=library', entries: ['src/views/SharedInteractionMotionView.vue', 'src/components/SiteShell.vue', 'src/components/capabilities/EffectsLibrary.vue'], limits: { jsGzipBytes: 225_000, cssGzipBytes: 35_000, requests: 44 } },
  { route: '/interaction-motion?tab=studio', entries: ['src/views/SharedInteractionMotionView.vue', 'src/components/SiteShell.vue', 'src/components/capabilities/CapabilityWorkbench.vue'], limits: { jsGzipBytes: 320_000, cssGzipBytes: 75_000, requests: 63 } },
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
