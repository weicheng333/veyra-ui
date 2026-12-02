import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const showcase = join(root, 'apps/showcase')
const requireFromShowcase = createRequire(join(showcase, 'package.json'))
const { parse } = createRequire(requireFromShowcase.resolve('vite/package.json'))('postcss')

const assetsPattern = /\.(?:svgz?|png|jpe?g|webp|gif|avif|ico|bmp)$/i
const tokenName = /^--(?:uds|fg|lg|veyra|fnd)-[a-z0-9]+(?:-[a-z0-9]+)*$/
const projectToken = /^--(?:uds|fg|lg|veyra|fnd)-/

function walkFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)
    if (['node_modules', 'dist', '.turbo'].includes(entry.name)) return []
    if (entry.isDirectory()) return walkFiles(path)
    return [path]
  }).sort()
}

function ruleScope(node) {
  const ancestors = []
  for (let parent = node.parent; parent && parent.type !== 'root'; parent = parent.parent) {
    if (parent.type === 'rule') ancestors.unshift(parent.selectors.map(s => s.trim()).sort().join(','))
    if (parent.type === 'atrule') ancestors.unshift('@' + parent.name + ' ' + parent.params)
  }
  return ancestors.join(' > ')
}

test('Core and theme CSS custom properties follow valid naming with no duplicate declarations in one scope', () => {
  const core = join(root, 'packages/core')
  const themes = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
    .map(entry => join(root, 'packages', entry.name))

  const readCss = dir => walkFiles(dir).filter(file => file.endsWith('.css'))
  for (const theme of themes) {
    const sheets = [...readCss(core), ...readCss(theme)]
    const problems = []
    for (const file of sheets) {
      const source = relative(root, file)
      const seen = new Set()
      parse(readFileSync(file, 'utf8'), { from: source }).walkDecls(decl => {
        if (!projectToken.test(decl.prop)) return
        const loc = `${source}:${decl.source.start.line}`
        if (!tokenName.test(decl.prop)) problems.push(`${loc} invalid token name ${decl.prop}`)
        const key = `${ruleScope(decl)} ${decl.prop}`
        if (seen.has(key)) problems.push(`${loc} duplicate declaration in same scope ${key}`)
        seen.add(key)
      })
    }
    assert.deepEqual(problems, [], relative(root, theme))
  }
})

test('Packages and Showcase contain no unauthorized binary image or standalone SVG assets', () => {
  const dirs = [
    join(root, 'packages/core'),
    join(root, 'packages/effects'),
    ...readdirSync(join(root, 'packages'), { withFileTypes: true })
      .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
      .map(entry => join(root, 'packages', entry.name)),
    join(showcase, 'src'),
    join(showcase, 'public'),
  ]
  const found = dirs.flatMap(dir => walkFiles(dir).filter(file => assetsPattern.test(file))).map(f => relative(root, f))
  assert.deepEqual(found, ['apps/showcase/public/favicon.svg'])
})

test('All repository markdown links and docs/ path references resolve to existing files', () => {
  const mdFiles = [
    join(root, 'AGENTS.md'),
    join(root, 'README.md'),
    ...walkFiles(join(root, 'docs')).filter(f => f.endsWith('.md')),
    ...readdirSync(join(root, 'packages'), { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => join(root, 'packages', entry.name, 'README.md'))
      .filter(f => existsSync(f)),
  ]
  for (const abs of mdFiles) {
    const rel = relative(root, abs)
    const content = readFileSync(abs, 'utf8')
    const baseDir = join(abs, '..')
    for (const [, link] of content.matchAll(/\]\(([^)#]+)(?:#[^)]+)?\)/g)) {
      if (/^(?:https?:\/\/|mailto:)/.test(link)) continue
      assert.ok(existsSync(join(baseDir, link)), `${rel}: broken markdown link "${link}"`)
    }
    // Check inline code doc references (excluding REBUILD_PLAN.md which intentionally lists deleted legacy paths)
    if (rel !== 'docs/specs/REBUILD_PLAN.md') {
      for (const [, docPath] of content.matchAll(/`(docs\/[A-Za-z0-9_./-]+\.md)`/g)) {
        assert.ok(existsSync(join(root, docPath)), `${rel}: stale docs path reference "${docPath}"`)
      }
    }
  }
})

test('Showcase public shell and shared Studio UI do not import components from non-Soft-Relief theme packages', () => {
  const publicSiteFiles = [
    'apps/showcase/src/components/SiteShell.vue',
    'apps/showcase/src/components/VeyraConfigProvider.vue',
    'apps/showcase/src/components/DevThemeSkillDrawer.vue',
    'apps/showcase/src/components/ThemeAiRulesDrawer.vue',
    'apps/showcase/src/views/LandingPage.vue',
    'apps/showcase/src/views/ThemeCatalog.vue',
    'apps/showcase/src/views/IntegrationGuide.vue',
    'apps/showcase/src/views/SharedInteractionMotionView.vue',
    'apps/showcase/src/components/capabilities/CapabilityWorkbench.vue',
    'apps/showcase/src/components/capabilities/ParameterSchemaForm.vue',
    'apps/showcase/src/components/capabilities/EasingCurveEditor.vue',
    'apps/showcase/src/components/capabilities/EffectsLibrary.vue',
    'apps/showcase/src/components/capabilities/EffectPreviewCard.vue',
    'apps/showcase/src/components/capabilities/CapabilityPreviewStage.vue',
  ]
  const offenders = []
  for (const rel of publicSiteFiles) {
    const content = readFileSync(join(root, rel), 'utf8')
    if (/from\s+['"]@veyra-ui\/theme-flat-glass['"]/.test(content)) {
      offenders.push(`${rel}: imports components from @veyra-ui/theme-flat-glass`)
    }
    if (rel !== 'apps/showcase/src/components/capabilities/CapabilityPreviewStage.vue' && /styles\/flat-glass/.test(content)) {
      offenders.push(`${rel}: imports flat-glass stylesheet into public site shell`)
    }
  }
  assert.deepEqual(offenders, [])
})
