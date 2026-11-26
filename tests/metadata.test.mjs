import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { test } from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'
import { fileURLToPath } from 'node:url'
import { buildThemeMetadata, serializeThemeMetadata } from '../scripts/build-theme-metadata.mjs'
import { validateContract } from '../scripts/shared-contracts.mjs'

const themeRoot = fileURLToPath(new URL('../packages/theme-flat-glass/', import.meta.url))
const coreRoot = fileURLToPath(new URL('../packages/core/', import.meta.url))
const resolveExport = createRequire(join(themeRoot, 'package.json')).resolve
const generatedPath = join(themeRoot, 'components/metadata.json')
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))

test('Dark Minimal Glass publishes its name and aliases under the existing theme identity', () => {
  const { meta, themeDesign } = readJson(resolveExport('@veyra-ui/theme-flat-glass/tokens'))
  const metadata = readJson(generatedPath)
  assert.equal(meta.id, 'flat-glass')
  assert.equal(meta.name, 'Dark Minimal Glass')
  assert.ok(meta.aliases.includes('Flat Glass V5'))
  assert.deepEqual(metadata.assets.identity, { name: meta.name, aliases: meta.aliases })
  assert.equal(metadata.theme.themeVersion, `flat-glass@${readJson(join(themeRoot, 'package.json')).version}`)
  assert.equal(themeDesign.primaryLanguage.name, 'Dark Minimalism')
  assert.deepEqual(themeDesign.secondaryLanguages.map(({ name }) => name), ['Glassmorphism'])
  assert.equal(themeDesign.depthTreatment.name, 'Soft Depth')
})

test('D10 checked-in metadata is current and repeatable byte for byte', () => {
  const generated = serializeThemeMetadata(buildThemeMetadata())
  assert.equal(generated, serializeThemeMetadata(buildThemeMetadata()))
  assert.equal(readFileSync(generatedPath, 'utf8'), generated)
})

test('D10 exposes approved schema leaf outputs for the three Design System tools', () => {
  const metadata = readJson(generatedPath)
  const { theme, components, packages } = metadata
  validateContract('theme_get_Output', theme)
  for (const { component } of components) {
    validateContract('component_get_Output', component)
    assert.equal(component.themeVersion, theme.themeVersion)
  }
  for (const pkg of Object.values(packages)) validateContract('theme_package_Output', pkg)

  const manifest = readJson(join(themeRoot, 'package.json'))
  const native = packages['native-css']
  const elementPlus = packages['element-plus']
  assert.equal(theme.packageName, manifest.name)
  assert.equal(theme.themeVersion, `flat-glass@${manifest.version}`)
  assert.equal(native.version, manifest.version)
  assert.equal(elementPlus.version, manifest.version)
  assert.equal(native.cssPath, elementPlus.cssPath)
  assert.equal(native.packageName, manifest.name)
  assert.equal(elementPlus.packageName, manifest.name)
  assert.equal(Object.hasOwn(native, 'adapterPath'), false)
  assert.equal(elementPlus.adapterPath, `${manifest.name}/element-plus`)
  assert.deepEqual(native.peers, [{ name: 'element-plus', range: '>=2.8.0 <3', optional: true }])
  assert.deepEqual(elementPlus.peers, native.peers)
})

test('D10 all 20 original specs and every advertised export resolve through Node', () => {
  const { theme, components, packages, assets } = readJson(generatedPath)
  const filenames = readdirSync(join(themeRoot, 'components/specs')).filter((file) => file.endsWith('.json')).sort()
  assert.equal(filenames.length, 20)
  assert.deepEqual(components.map(({ sourcePath }) => basename(sourcePath)), filenames)
  assert.equal(new Set(theme.exports).size, theme.exports.length)

  for (const specifier of theme.exports) {
    const target = resolveExport(specifier)
    assert.ok(readFileSync(target).length > 0, specifier)
  }
  const cssPaths = [packages['native-css'].cssPath, packages['element-plus'].adapterPath]
  for (const specifier of cssPaths) assert.ok(theme.exports.includes(specifier))
  for (const { sourcePath, sourceStatus, component } of components) {
    assert.ok(theme.exports.includes(component.specPath))
    assert.equal(resolveExport(component.specPath), join(themeRoot, sourcePath))
    const spec = readJson(resolveExport(component.specPath))
    assert.equal(spec.id ?? spec.name, component.id)
    assert.equal(sourceStatus, spec.status ?? null)
  }
  assert.equal(readJson(resolveExport(assets.tokensPath)).meta.id, 'flat-glass')
  for (const { specifier, id } of Object.values(assets.schemas)) {
    assert.ok(theme.exports.includes(specifier))
    assert.equal(readJson(resolveExport(specifier)).$id, id)
  }
})

test('D10 keeps peer palettes, their token exports and platform guidance statuses', () => {
  const { assets, theme } = readJson(generatedPath)
  assert.deepEqual(theme.palettes, ['polar-lavender', 'rose', 'smoked'])
  assert.deepEqual(assets.palettes.map(({ id }) => id), theme.palettes)
  for (const { id, cssPath, tokensPath, mappingGaps } of assets.palettes) {
    assert.equal(cssPath, `${theme.packageName}/css/palettes/${id}.css`)
    assert.ok(theme.exports.includes(cssPath))
    assert.equal(readJson(resolveExport(tokensPath)).meta.id, id)
    assert.deepEqual(mappingGaps, [])
  }
  assert.deepEqual(theme.platforms.filter(({ status }) => status === 'implemented').map(({ platform }) => platform),
    ['react', 'vue', 'web'])
  assert.deepEqual(theme.platforms.filter(({ status }) => status === 'guidance').map(({ platform }) => platform),
    ['android-compose', 'figma', 'react-native', 'swiftui'])
})

test('D10 distinguishes modern, draft, and legacy formats and traces mapping gaps', () => {
  const { components } = readJson(generatedPath)
  const byId = Object.fromEntries(components.map((row) => [row.component.id, row]))
  assert.equal(components.filter(({ implementation }) => implementation === 'implemented').length, 11)
  assert.equal(components.filter(({ implementation }) => implementation === 'guidance').length, 9)
  assert.deepEqual(byId.input.component.adapters, ['element-plus', 'native-css'])
  assert.deepEqual(byId.input.component.materials, ['inset'])
  assert.deepEqual(byId.input.component.states, ['default', 'disabled', 'focusVisible', 'hover', 'loading', 'pressed'])
  assert.deepEqual(byId.select.component.adapters, ['element-plus'])
  assert.deepEqual(byId.select.component.materials, ['inset', 'surface'])
  assert.equal(byId.select.sourceMaterialTier, 'C-inset-closed/B-surface-popper')
  assert.deepEqual(byId.drawer.component.adapters, ['element-plus'])
  assert.equal(byId.layout.sourceStatus, null)
  assert.equal(byId.layout.component.status, 'published')
  assert.deepEqual(byId.layout.component.states, [])
  assert.deepEqual(byId.layout.component.materials, [])
  assert.deepEqual(byId.layout.component.adapters, ['native-css'])
  assert.deepEqual(byId['page-shell'].component.states, [])
  assert.equal(byId.tree.component.status, 'draft')
  assert.equal(byId.tree.adapterEvidence['element-plus'], '.el-tree')
  assert.deepEqual(byId.tree.component.adapters, [])
  assert.deepEqual(byId.tree.component.states, ['collapsed', 'disabled', 'dragging', 'expanded', 'hover', 'selected'])
  assert.ok(byId.tree.mappingGaps.length)
  assert.deepEqual(byId.tree.component.constraints, readJson(resolveExport(byId.tree.component.specPath)).rules)
})

test('D10 fails on spec ID mismatch and a missing public export target', (t) => {
  const fixture = mkdtempSync(join(tmpdir(), 'veyra-metadata-test-'))
  t.after(() => rmSync(fixture, { recursive: true, force: true }))
  cpSync(themeRoot, fixture, { recursive: true, filter: (path) => basename(path) !== 'node_modules' })

  const specPath = join(fixture, 'components/specs/button.json')
  const original = readFileSync(specPath, 'utf8')
  writeFileSync(specPath, JSON.stringify({ ...JSON.parse(original), id: 'card' }))
  assert.throws(() => buildThemeMetadata(fixture), /Source ID does not match filename.*button\.json/)
  writeFileSync(specPath, original)

  rmSync(join(fixture, 'adapters/element-plus/index.css'))
  assert.throws(() => buildThemeMetadata(fixture), /Missing export target: .*\/element-plus/)
})

test('D10 shared registry rejects invalid theme and component projections', () => {
  const { theme, packages, components } = readJson(generatedPath)
  assert.throws(() => validateContract('theme_get_Output', { ...theme, ruleVersion: undefined }))
  assert.throws(() => validateContract('theme_package_Output', { ...packages['native-css'], extra: true }))
  assert.throws(() => validateContract('component_get_Output', { ...components[0].component, status: 'implemented' }))
})

test('Flat Glass sources conform to the shipped component, theme and palette schemas', () => {
  const ajv = new Ajv2020({ allErrors: true })
  for (const [schema, files] of [
    ['component.spec', readdirSync(join(themeRoot, 'components/specs')).filter(name => name.endsWith('.json')).map(name => 'components/specs/' + name)],
    ['theme.tokens', ['tokens/theme.tokens.json']],
    ['palette.tokens', readdirSync(join(themeRoot, 'tokens/palettes')).filter(name => name.endsWith('.json')).map(name => 'tokens/palettes/' + name)],
  ]) {
    const validate = ajv.compile(readJson(join(themeRoot, 'schemas', schema + '.schema.json')))
    for (const path of files) {
      assert.ok(validate(readJson(join(themeRoot, path))), path + ': ' + ajv.errorsText(validate.errors))
    }
  }
})

test('Core tokens conform to the exported schema and match the CSS type scale', () => {
  const resolveCore = createRequire(join(coreRoot, 'package.json')).resolve
  const { name: packageName } = readJson(join(coreRoot, 'package.json'))
  const ajv = new Ajv2020({ allErrors: true })
  const validate = ajv.compile(readJson(resolveCore(`${packageName}/schema`)))
  const tokens = readJson(resolveCore(`${packageName}/tokens`))
  assert.ok(validate(tokens), ajv.errorsText(validate.errors))

  const typographyTokens = Object.entries(tokens.typography)
    .filter(([id]) => id.startsWith('type-'))
  const roles = ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'small', 'caption']
  const tokenIds = roles.flatMap(role => ['size', 'weight', 'leading'].map(property => `type-${role}-${property}`))
  assert.deepEqual(typographyTokens.map(([id]) => id).sort(), tokenIds.sort())

  const css = readFileSync(resolveCore(`${packageName}/css`), 'utf8')
  const declarations = [...css.matchAll(/^\s*--uds-(type-[a-z0-9-]+):\s*([^;]+);/gm)]
    .map(([, id, value]) => [id, value.trim()])
  assert.deepEqual(
    declarations.sort(),
    typographyTokens.map(([id, token]) => [id, String(token.$value)]).sort(),
  )
})

test('Showcase coverage counts are distinct from the adapter assessment', () => {
  const { showcase, summary } = readJson(join(themeRoot, 'components/coverage.json'))
  const catalog = readJson(fileURLToPath(new URL('../apps/showcase/src/data/flatGlassShowcase.json', import.meta.url)))
  assert.equal(showcase.entries.length, 82)
  assert.equal(showcase.componentPreviewCount, 78)
  assert.equal(showcase.entries.filter(({ preview }) => preview === 'foundations-reference').length, 4)
  assert.deepEqual(showcase.entries.map(({ id }) => id), catalog.map(({ id }) => id))
  assert.equal(new Set(catalog.map(({ id }) => id)).size, 82)
  assert.ok(showcase.entries.every(({ preview }) => preview !== 'missing'))
  for (const [status, count] of Object.entries(showcase.counts)) {
    assert.equal(count, showcase.entries.filter(({ adapter }) => adapter === status).length)
  }
  assert.equal(summary.total, 60)
})
