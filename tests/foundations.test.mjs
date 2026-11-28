import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { transformSync } from 'esbuild'
import { componentBehaviors } from './fixtures/foundations-browser/component-behaviors.mjs'
import { foundationModules, foundationTokens } from './fixtures/foundations-registry.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const showcase = join(root, 'apps/showcase')
const requireFromShowcase = createRequire(join(showcase, 'package.json'))
// Use the same stylesheet parser as the Showcase build.
const { parse } = createRequire(requireFromShowcase.resolve('vite/package.json'))('postcss')
const assetsPattern = /\.(?:svgz?|png|jpe?g|webp|gif|avif|ico|bmp)$/i
const tokenName = /^--(?:uds|fg|lg|veyra|fnd)-[a-z0-9]+(?:-[a-z0-9]+)*$/
const projectToken = /^--(?:uds|fg|lg|veyra|fnd)-/

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)
    if (['node_modules', 'dist', '.turbo'].includes(entry.name)) return []
    if (entry.isDirectory()) return files(path)
    return [path]
  }).sort()
}

const core = join(root, 'packages/core')
const themes = readdirSync(join(root, 'packages'), { withFileTypes: true })
  .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
  .map(entry => join(root, 'packages', entry.name))
const foundationCSS = join(showcase, 'src/styles/foundations.css')

function scope(node) {
  const ancestors = []
  for (let parent = node.parent; parent && parent.type !== 'root'; parent = parent.parent) {
    if (parent.type === 'rule') ancestors.unshift(parent.selectors.map(selector => selector.trim()).sort().join(','))
    if (parent.type === 'atrule') ancestors.unshift('@' + parent.name + ' ' + parent.params)
  }
  return ancestors.join(' > ')
}

function inspectTokens(stylesheets) {
  const definitions = new Set()
  const references = []
  const problems = []

  for (const [source, css] of stylesheets) {
    const selectors = new Set()
    parse(css, { from: source }).walkDecls(declaration => {
      const { prop, value } = declaration
      const location = source + ':' + declaration.source.start.line
      if (projectToken.test(prop)) {
        if (!tokenName.test(prop)) problems.push(location + ' invalid token name ' + prop)
        const key = scope(declaration) + ' ' + prop
        if (selectors.has(key)) problems.push(location + ' duplicate declaration in the same scope ' + key)
        selectors.add(key)
        definitions.add(prop)
      }
      for (const [, name] of value.matchAll(/\bvar\(\s*(--(?:uds|fg|fnd)-[\w-]+)\s*\)/g)) references.push([name, location])
    })
  }

  for (const [name, location] of references) {
    if (!definitions.has(name)) problems.push(location + ' references undeclared ' + name + ' without a fallback')
  }
  return { definitions, problems }
}

test('Foundation registry defines the nine unique sections and valid required token names', () => {
  assert.deepEqual(foundationModules.map(([id]) => id), [
    'colors', 'typography', 'icons', 'spacing', 'radius', 'borders', 'effects', 'grid', 'motion',
  ])
  for (const [id, zh, en] of foundationModules) assert.ok(zh.trim() && en.trim(), id + ' is missing a localized label')
  assert.equal(new Set(foundationTokens).size, foundationTokens.length)
  for (const token of foundationTokens) assert.match(token, tokenName)
})

test('Core, theme and Foundations styles have valid tokens and no duplicate declarations in one scope', () => {
  const readStyles = directory => files(directory).filter(file => file.endsWith('.css'))
  for (const theme of themes) {
    const stylesheets = [...readStyles(core), ...readStyles(theme)]
    if (theme.endsWith('theme-flat-glass')) stylesheets.push(foundationCSS)
    const { problems } = inspectTokens(stylesheets.map(file => [relative(root, file), readFileSync(file, 'utf8')]))
    assert.deepEqual(problems, [], relative(root, theme))
  }
})

test('Foundation tokens resolve from Core and Flat Glass rather than another theme', () => {
  const paths = [
    'packages/core/css/index.css',
    'packages/theme-flat-glass/css/index.css',
    'packages/theme-flat-glass/adapters/element-plus/index.css',
  ]
  const { definitions } = inspectTokens(paths.map(path => [path, readFileSync(join(root, path), 'utf8')]))
  const missing = foundationTokens.filter(token => !definitions.has(token))
  assert.deepEqual(missing, [])
})

test('Token checker rejects missing and duplicate declarations while allowing overrides and fallbacks', () => {
  const { problems } = inspectTokens([
    ['sample.css', `:root { --fg-accent: blue; --fg-accent: red; --fg-wrong_case: red }
      [data-palette] { --fg-accent: purple }
      @media (forced-colors: active) { :root { --fg-accent: CanvasText } }
      .sample { color: var(--fg-absent); background: var(--fg-optional, var(--fg-accent)); }
    `],
  ])
  assert.equal(problems.length, 3)
  assert.match(problems.join('\n'), /invalid token name --fg-wrong_case/)
  assert.match(problems.join('\n'), /duplicate declaration in the same scope :root --fg-accent/)
  assert.match(problems.join('\n'), /undeclared --fg-absent/)
})

test('Theme packages and Showcase source contain only the existing approved image asset', () => {
  const assets = [core, ...themes, join(showcase, 'src'), join(showcase, 'public')]
    .flatMap(directory => files(directory).filter(file => assetsPattern.test(file)))
    .map(file => relative(root, file))
  assert.deepEqual(assets, ['apps/showcase/public/favicon.svg'])
})

test('Foundations previews use the shared section and contain no authored image or inline SVG markup', () => {
  const components = join(showcase, 'src/components')
  const moduleFiles = files(join(components, 'foundations')).filter(file => file.endsWith('.vue'))
  const paths = [...moduleFiles, join(components, 'FlatGlassFoundations.vue'), foundationCSS]
  for (const file of paths) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /<(?:img|picture|svg|ElImage)\b|\bdata:image\/|url\([^)]*\.(?:svgz?|png|jpe?g|webp|gif|avif)(?:[?#][^)]*)?['"]?\)/i, relative(root, file))
  }
  const modules = moduleFiles.filter(file => !/Foundation(?:Section|Tokens)\.vue$/.test(file))
  const content = modules.map(file => readFileSync(file, 'utf8')).join('\n')
  assert.equal((content.match(/<FoundationSection\b/g) ?? []).length, foundationModules.length)
})

test('The repository instructions route design-system work to the existing authority', () => {
  assert.match(readFileSync(join(root, 'AGENTS.md'), 'utf8'), /\]\(docs\/design-system\/THEME_DESIGN\.md\)/)
  assert.match(readFileSync(join(root, 'docs/design-system/THEME_DESIGN.md'), 'utf8'), /materialApplicationPolicy/)
  const instructions = readFileSync(join(root, 'AGENTS.md'), 'utf8')
  assert.match(instructions, /\[UI Kit Showcase v2\.0\]\(docs\/design-system\/UI_KIT_SHOWCASE\.md\)/)
  assert.match(instructions, /docs\/design-system\/UI_KIT_IMPLEMENTATION\.md#新增与修改物料的执行顺序/)
  assert.match(readFileSync(join(root, 'docs/design-system/UI_KIT_SHOWCASE.md'), 'utf8'), /^# .+ v2\.0$/m)
  assert.match(readFileSync(join(root, 'docs/design-system/UI_KIT_IMPLEMENTATION.md'), 'utf8'), /^## Showcase Presentation Standard$/m)
  const layout = JSON.parse(readFileSync(join(root, 'packages/theme-flat-glass/components/specs/layout.json'), 'utf8'))
  assert.ok(layout.anatomy.every(part => !part.required), 'Layout primitives must remain optional')
})

test('The UI Kit material, interaction, component and block views reuse the shared documentation controls', () => {
  for (const file of [
    'foundations/FoundationSection.vue', 'FlatGlassMaterials.vue', 'FlatGlassInteractionMotion.vue', 'GallerySample.vue', 'FlatGlassPatterns.vue',
  ]) {
    const source = readFileSync(join(showcase, 'src/components', file), 'utf8')
    assert.match(source, /<MaterialShowcaseContainer\b/, file)
    assert.doesNotMatch(source, /<details\b/, file)
  }
})

test('Showcase ownership has resolvable references and has a scoped appearance decision for every catalog entry', () => {
  const catalog = JSON.parse(readFileSync(join(showcase, 'src/data/flatGlassShowcase.json'), 'utf8'))
  const ownership = JSON.parse(readFileSync(join(showcase, 'src/data/flatGlassOwnership.json'), 'utf8'))
  const foundations = new Set(foundationModules.map(([id]) => id))
  const componentIds = new Set(catalog.filter(item => !item.foundation).map(item => item.id))
  const materialIds = new Set(Object.keys(ownership.materials))
  const interactionIds = new Set(Object.keys(ownership.interactionMotion))
  const { themeDesign } = JSON.parse(readFileSync(join(root, 'packages/theme-flat-glass/tokens/theme.tokens.json'), 'utf8'))
  for (const id of themeDesign.dependencies.foundations) assert.ok(foundations.has(id), id)
  for (const id of themeDesign.dependencies.styleMaterials) assert.ok(materialIds.has(id), id)
  for (const id of themeDesign.dependencies.interactionMotion ?? []) assert.ok(interactionIds.has(id), id)
  for (const [region, policy] of Object.entries(themeDesign.materialApplicationPolicy)) {
    assert.ok(policy.availableAppearances.includes(policy.defaultAppearance), region)
    for (const appearance of policy.availableAppearances) assert.ok(appearance in themeDesign.surfaceAppearances, region)
  }
  const css = themes.flatMap(directory => files(directory).filter(path => path.endsWith('.css')))
    .map(path => readFileSync(path, 'utf8')).join('\n')
  assert.deepEqual(Object.fromEntries(catalog.filter(item => item.foundation).map(item => [item.id, item.foundation])), {
    color: 'colors', typography: 'typography', icon: 'icons', border: 'borders',
  })
  for (const item of catalog.filter(item => item.foundation)) assert.ok(foundations.has(item.foundation))
  for (const [id, material] of Object.entries(ownership.materials)) {
    assert.ok(material.foundations.length, id)
    for (const foundation of material.foundations) assert.ok(foundations.has(foundation), id + ' → ' + foundation)
    for (const token of material.tokens) assert.ok(css.includes(token + ':'), id + ' → ' + token)
  }
  for (const [id, effect] of Object.entries(ownership.interactionMotion)) {
    assert.ok(effect.foundations.length, id)
    for (const foundation of effect.foundations) assert.ok(foundations.has(foundation), id + ' → ' + foundation)
    for (const material of effect.materials ?? []) assert.ok(materialIds.has(material), id + ' → ' + material)
    for (const token of effect.tokens) assert.ok(css.includes(token + ':'), id + ' → ' + token)
  }
  for (const item of Object.values(ownership.layoutsBlocks)) {
    for (const id of item.components) assert.ok(componentIds.has(id), id)
    for (const id of item.materials) assert.ok(materialIds.has(id), id)
    for (const id of item.interactionMotion ?? []) assert.ok(interactionIds.has(id), id)
    for (const id of item.foundations) assert.ok(foundations.has(id), id)
  }
  const { appearanceCapabilities: matrix } = JSON.parse(readFileSync(join(root, 'packages/theme-flat-glass/components/coverage.json'), 'utf8'))
  assert.equal(matrix.themeId, 'flat-glass')
  assert.deepEqual(Object.keys(matrix.components), catalog.map(entry => entry.id))
  for (const [id, entry] of Object.entries(matrix.components)) {
    for (const decision of [entry, entry.native].filter(Boolean)) {
      assert.ok(decision.componentName && decision.baseComponent && decision.anatomy, id)
      assert.equal(decision.decisionReason.length, 2)
      const ids = decision.appearances.map(variant => variant.id)
      assert.deepEqual([...ids, ...Object.keys(decision.unsupportedAppearances)].sort(), Object.keys(themeDesign.surfaceAppearances).sort())
      assert.ok(decision.defaultAppearance === null ? !ids.length : ids.includes(decision.defaultAppearance), id)
      for (const variant of decision.appearances) {
        assert.ok(variant.scopes.length)
        for (const material of variant.styleMaterials) assert.ok(materialIds.has(material), material)
        if (variant.validationStatus === 'browser-verified') {
          assert.ok(variant.verifiedBy)
          assert.equal(variant.implementationStatus, 'implemented')
          if (variant.previewClass) assert.ok(css.includes('.' + variant.previewClass))
        }
      }
    }
  }
  const { button, card, checkbox, dialog, anchor } = matrix.components
  assert.equal(button.classification, 'single')
  assert.equal(button.native.classification, 'multi')
  assert.equal(button.native.defaultAppearance, themeDesign.materialApplicationPolicy['form-controls'].defaultAppearance)
  assert.equal(card.defaultAppearance, themeDesign.materialApplicationPolicy['content-cards'].defaultAppearance)
  assert.deepEqual(card.appearances.map(variant => variant.id), ['solid', 'glass'])
  assert.equal(checkbox.classification, 'single')
  assert.deepEqual(dialog.partialMaterialRegions, ['dialog panel'])
  assert.equal(anchor.classification, 'not-applicable')
  assert.deepEqual(matrix.components['date-picker'].appearances[0].scopes, ['trigger', 'calendar popper'])
})

function checkComponentOwnership(catalog, behaviors) {
  const foundations = new Set(foundationModules.map(([id]) => id))
  const officialEntries = new Set()
  const checked = new Set()
  for (const entry of catalog) {
    const { id, foundation, foundationDependency, href } = entry
    assert.ok(!officialEntries.has(href), id + ': duplicate official catalog URL ' + href)
    officialEntries.add(href)
    if (Object.hasOwn(entry, 'foundation')) {
      assert.ok(foundations.has(foundation), id + ': unknown Foundation ' + foundation)
      assert.ok(!Object.hasOwn(entry, 'foundationDependency'), id + ': conflicting owners')
      continue
    }
    assert.ok(Object.hasOwn(entry, 'foundationDependency'), id + ': missing Foundation ownership decision')
    if (foundationDependency === null) continue
    assert.ok(foundations.has(foundationDependency), id + ': unknown Foundation ' + foundationDependency)
    assert.equal(entry.kind, 'component', id)
    const check = behaviors.get(id)
    assert.equal(typeof check?.verify, 'function', id + ': missing browser behavior test')
    assert.equal(foundationDependency, check.foundation, id + ': unexpected upstream Foundation')
    assert.equal(entry.category, check.category, id + ': unexpected v1.2 category')
    checked.add(id)
  }
  for (const id of behaviors.keys()) {
    assert.ok(checked.has(id), id + ': browser behavior lost its catalog dependency')
  }
}

test('Every catalog entry declares its ownership and every Foundation-adjacent preview has a browser case', () => {
  const catalog = JSON.parse(readFileSync(join(showcase, 'src/data/flatGlassShowcase.json'), 'utf8'))
  checkComponentOwnership(catalog, componentBehaviors)
})

test('Ownership review rejects omissions, duplicate entries, conflicting owners and untested behaviors', () => {
  const text = { id: 'text', kind: 'component', category: 'basic', href: '/text' }
  const cases = new Map([['text', componentBehaviors.get('text')]])
  const linked = { ...text, foundationDependency: 'typography' }
  assert.throws(() => checkComponentOwnership([text], cases), /text: missing Foundation ownership decision/)
  assert.throws(() => checkComponentOwnership([linked, { ...linked, id: 'other-text' }], cases), /duplicate official catalog URL/)
  assert.throws(() => checkComponentOwnership([{ ...linked, foundation: 'typography' }], cases), /conflicting owners/)
  assert.throws(() => checkComponentOwnership([{ ...linked, foundationDependency: 'typo' }], cases), /unknown Foundation/)
  assert.throws(() => checkComponentOwnership([linked], new Map()), /text: missing browser behavior test/)
  assert.throws(() => checkComponentOwnership([{ ...linked, foundationDependency: null }], cases), /text: browser behavior lost its catalog dependency/)
})

test('Catalog entries have Vue-compilable examples, including the Native CSS alternatives', async () => {
  const { parse, compileScript, compileTemplate } = requireFromShowcase('vue/compiler-sfc')
  const loadExamples = file => {
    const path = join(showcase, 'src/data', file)
    const { code } = transformSync(readFileSync(path, 'utf8'), { loader: 'ts', format: 'esm' })
    return import('data:text/javascript,' + encodeURIComponent(code))
  }
  const { componentSamples } = await loadExamples('componentSamples.ts')
  const { elementPlusCatalog } = await loadExamples('elementPlusCatalog.ts')
  const catalog = JSON.parse(readFileSync(join(showcase, 'src/data/flatGlassShowcase.json'), 'utf8'))
  const examples = new Map([
    ...componentSamples.map(sample => [sample.id, [sample.epCode, sample.nativeCode].filter(Boolean)]),
    ...elementPlusCatalog.map(sample => [sample.id, [sample.code]]),
  ])
  for (const { id, foundation } of catalog) {
    if (!foundation) assert.ok(examples.get(id)?.[0], id + ' has no code example')
    else assert.equal(examples.has(id), false, id + ' duplicates a Foundation')
  }

  for (const [id, codes] of examples) {
    for (const code of new Set(codes)) {
      const boundary = code.indexOf('\n\n<script')
      const markup = boundary < 0 ? code : code.slice(0, boundary)
      const script = boundary < 0 ? '' : code.slice(boundary)
      const filename = id + '.vue'
      const { descriptor, errors } = parse(`<template>${markup}</template>${script}`, { filename })
      assert.deepEqual(errors, [], filename)
      assert.deepEqual(compileTemplate({ id, filename, source: descriptor.template.content }).errors, [], filename)
      if (descriptor.scriptSetup) assert.doesNotThrow(() => compileScript(descriptor, { id }), filename)
    }
  }
})


test('Appearance analysis discovers scoped variants without marking missing CSS as implemented', async () => {
  const { buildAppearanceCapabilities } = await import('../scripts/component-appearances.mjs')
  const theme = JSON.parse(readFileSync(join(root, 'packages/theme-flat-glass/tokens/theme.tokens.json'), 'utf8'))
  theme.meta.id = 'sample-theme'
  const entries = [{ id: 'date-picker', name: 'DatePicker', category: 'form', anatomy: 'Trigger, calendar popper and day' }]
  const recipes = { 'date-picker': { elementPlus: [
    { appearance: 'solid', scopes: ['trigger', 'calendar popper'], styleMaterials: ['surface'], evidence: ['.trigger'] },
    { appearance: 'glass', scopes: ['calendar popper'], scopeKind: 'region', policyRegion: 'floating-panels',
      styleMaterials: ['surface'], evidence: ['.glass-popper'], previewClass: 'glass-popper', verifiedBy: 'browser/date-picker' },
  ] } }
  const { components } = buildAppearanceCapabilities({ theme, entries, baseline: 'test', nativeCss: '', adapterCss: '.trigger {}', recipes })
  const picker = components['date-picker']
  assert.equal(picker.classification, 'partial')
  assert.equal(picker.defaultAppearance, 'solid')
  assert.deepEqual(picker.partialMaterialRegions, ['calendar popper'])
  assert.equal(picker.appearances[0].implementationStatus, 'implemented')
  assert.equal(picker.appearances[1].implementationStatus, 'pending')
  assert.equal(picker.appearances[1].validationStatus, 'pending')
})
