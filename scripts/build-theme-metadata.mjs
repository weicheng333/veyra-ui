import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateContract } from './shared-contracts.mjs'

const themeRoot = fileURLToPath(new URL('../packages/theme-flat-glass/', import.meta.url))
const outputPath = 'components/metadata.json'

// Keep the source lifecycle separate from the presence of a stylesheet selector.
// A draft may have CSS coverage while its behavior and spec are still provisional.
const mappings = {
  button: { roles: ['action'], materials: ['flat'], native: '.fg-button', ep: '.el-button' },
  card: { roles: ['object', 'supporting'], materials: ['glass', 'surface'], native: '.fg-card--v1', ep: '.el-card' },
  checkbox: { roles: ['input'], ep: '.el-checkbox' },
  'credit-card': { roles: ['object'], native: '.fg-credit-card' },
  dialog: { roles: ['overlay'], ep: '.el-dialog' },
  drawer: {
    roles: ['overlay'],
    ep: '.el-drawer',
    notes: ['The HTML example describes dialog semantics. The drawer recipe is Element Plus only.'],
  },
  feedback: {
    roles: ['feedback'],
    materials: ['surface'],
    notes: ['The draft groups multiple feedback components. Current short feedback guidance uses a light surface.'],
  },
  input: { roles: ['input'], native: '.fg-input', ep: '.el-input__wrapper' },
  layout: { roles: ['layout'], materials: [], native: '.fg-container' },
  'list-item': { roles: ['supporting'], native: '.fg-list-item--v1' },
  navigation: { roles: ['navigation'] },
  'page-shell': { roles: ['canvas', 'supporting'], native: '.fg-canvas' },
  radio: { roles: ['input'], ep: '.el-radio' },
  segmented: { roles: ['navigation'], native: '.fg-segmented', ep: '.el-segmented' },
  select: {
    roles: ['input', 'overlay'],
    materials: ['inset', 'surface'],
    ep: '.el-select__wrapper',
    notes: [
      'The HTML example references .fg-select, for which there is no verified native recipe.',
    ],
  },
  'sidebar-nav': { roles: ['navigation'], native: '.fg-sidebar' },
  switch: { roles: ['input'], ep: '.el-switch__core' },
  table: {
    roles: ['data'],
    materials: ['inset'],
    ep: '.el-table',
    notes: ['The draft labels the table flat. MATERIAL_TIERS.md describes a recessed surface.'],
  },
  textarea: { roles: ['input'], ep: '.el-textarea__inner' },
  tree: { roles: ['data', 'navigation'], ep: '.el-tree' },
}

const materialByTier = {
  'A-glass': 'glass',
  'B-surface': 'surface',
  'C-inset': 'inset',
  'C-flat': 'flat',
}

const platforms = [
  { platform: 'vue', status: 'implemented' },
]

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

function sortedEntries(record) {
  return Object.keys(record).sort().map((key) => [key, record[key]])
}

function resolveExportTarget(target) {
  if (typeof target === 'string') return target
  if (target && typeof target === 'object' && typeof target.default === 'string') return target.default
  return null
}

function publicExports(root, manifest) {
  const paths = new Map()
  for (const [subpath, rawTarget] of sortedEntries(manifest.exports)) {
    const target = resolveExportTarget(rawTarget)
    if ((subpath !== '.' && !subpath.startsWith('./')) || !target || !target.startsWith('./')) {
      throw new Error(`Unrecognized export: ${subpath}`)
    }
    if (!subpath.includes('*') && !target.includes('*')) {
      const specifier = subpath === '.' ? manifest.name : `${manifest.name}/${subpath.slice(2)}`
      paths.set(specifier, target.slice(2))
      continue
    }

    const [prefix, suffix, extra] = basename(target).split('*')
    if (suffix === undefined || extra !== undefined || dirname(target).includes('*') ||
      subpath.split('*').length !== 2) {
      throw new Error(`Unrecognized export pattern: ${subpath} -> ${target}`)
    }
    for (const filename of readdirSync(join(root, dirname(target))).sort()) {
      if (!filename.startsWith(prefix) || !filename.endsWith(suffix) ||
        filename.length <= prefix.length + suffix.length) continue
      const substitution = filename.slice(prefix.length, filename.length - suffix.length)
      const specifier = `${manifest.name}/${subpath.slice(2).replace('*', () => substitution)}`
      // Exact export overrides take precedence over wildcard patterns.
      if (!Object.hasOwn(manifest.exports, subpath.replace('*', () => substitution))) {
        paths.set(specifier, target.slice(2).replace('*', () => substitution))
      }
    }
  }
  for (const [specifier, target] of paths) {
    if (!statSync(join(root, target), { throwIfNoEntry: false })?.isFile()) {
      throw new Error(`Missing export target: ${specifier} -> ${target}`)
    }
  }
  return paths
}

function requireTarget(paths, specifier, sourcePath) {
  if (paths.get(specifier) !== sourcePath) {
    throw new Error(`Expected ${specifier} to export ${sourcePath}`)
  }
}

function readThemeAssets(root, name, paths) {
  const themeTokens = readJson(join(root, paths.get(`${name}/tokens`)))
  if (typeof themeTokens.meta?.id !== 'string' || !themeTokens.meta.id) {
    throw new Error('Theme tokens must declare a theme ID')
  }

  const schemas = Object.fromEntries(['component', 'palette', 'theme'].map((kind) => {
    const specifier = `${name}/schema/${kind}`
    const schema = readJson(join(root, paths.get(specifier)))
    if (!schema.$id) throw new Error(`Missing schema ID: ${specifier}`)
    return [kind, { specifier, id: schema.$id }]
  }))
  requireTarget(paths, schemas.theme.specifier, posix.join('tokens', themeTokens.$schema))

  const palettePrefix = `${name}/css/palettes/`
  const palettes = Array.from(paths.keys()).filter((specifier) => specifier.startsWith(palettePrefix))
    .sort().map((cssPath) => {
      const id = basename(cssPath, '.css')
      const tokensPath = `${name}/tokens/palettes/${id}.tokens.json`
      const target = paths.get(tokensPath)
      if (!target) {
        return {
          id,
          cssPath,
          mappingGaps: ['No standalone palette token export.'],
        }
      }

      const paletteTokens = readJson(join(root, target))
      if (paletteTokens.meta.id !== id || paletteTokens.meta.family !== themeTokens.meta.id ||
        paletteTokens.meta.stylesheet !== cssPath) {
        throw new Error(`Palette tokens do not match CSS export: ${tokensPath}`)
      }
      requireTarget(paths, schemas.palette.specifier, posix.join(dirname(target), paletteTokens.$schema))
      return { id, cssPath, tokensPath, schemaPath: schemas.palette.specifier, mappingGaps: [] }
    })

  return {
    themeId: themeTokens.meta.id,
    assets: {
      tokensPath: `${name}/tokens`,
      ...(paths.has(`${name}/coverage`) ? { appearanceCapabilitiesPath: `${name}/coverage` } : {}),
      identity: { name: themeTokens.meta.name, aliases: themeTokens.meta.aliases ?? [] },
      schemas,
      palettes,
    },
  }
}

function readComponentStates(id, states) {
  if (states === undefined) return []
  if (Array.isArray(states)) return [...states].sort()
  if (states && typeof states === 'object') return Object.keys(states).sort()
  throw new Error(`Unrecognized state format: ${id}`)
}

function readComponentStatus(id, spec, adapterEvidence) {
  if (id === 'layout' && spec.name === id && spec.status === undefined) {
    return Object.hasOwn(adapterEvidence, 'native-css') ? 'published' : 'draft'
  }
  if (spec.status === 'implemented') return 'published'
  if (spec.status === 'draft' || spec.status === 'provisional') return 'draft'
  throw new Error(`Unrecognized source status: ${id} (${spec.status})`)
}

function collectAdapterEvidence(mapping, css) {
  const adapterEvidence = {}
  const mappingGaps = []
  const selectors = { 'native-css': mapping.native, 'element-plus': mapping.ep }
  for (const [adapter, selector] of sortedEntries(selectors)) {
    if (!selector) continue
    const escaped = selector.replaceAll('.', '\\.')
    if (new RegExp(`${escaped}(?![\\w-])`, 'u').test(css[adapter])) {
      adapterEvidence[adapter] = selector
    } else {
      mappingGaps.push(`Missing ${adapter} selector: ${selector}.`)
    }
  }
  return { adapterEvidence, mappingGaps }
}

function projectComponent(root, filename, name, themeVersion, paths, css) {
  const id = basename(filename, '.json')
  const sourcePath = `components/specs/${filename}`
  const spec = readJson(join(root, sourcePath))
  const sourceId = id === 'layout' ? (spec.id ?? spec.name) : spec.id
  if (sourceId !== id) throw new Error(`Source ID does not match filename: ${sourcePath}`)
  if (!Object.hasOwn(mappings, id)) throw new Error(`Review component mapping before adding: ${id}`)
  const mapping = mappings[id]

  const specPath = `${name}/components/${id}`
  requireTarget(paths, specPath, sourcePath)
  if (spec.$schema) {
    requireTarget(paths, `${name}/schema/component`, posix.join(dirname(sourcePath), spec.$schema))
  }

  const { adapterEvidence, mappingGaps } = collectAdapterEvidence(mapping, css)
  const status = readComponentStatus(id, spec, adapterEvidence)
  const adapters = status === 'published' ? Object.keys(adapterEvidence) : []
  const tierMaterial = materialByTier[spec.materialTier]
  const materials = mapping.materials ?? (tierMaterial ? [tierMaterial] : [])
  const states = readComponentStates(id, spec.states)
  if (status === 'draft') mappingGaps.push('Draft specification. Adapter selectors, when present, show CSS coverage only.')
  if (status === 'published' && !adapters.length) mappingGaps.push('No verified adapter selector.')
  if (!states.length) mappingGaps.push('No component states declared in the source.')
  if (id === 'layout' && spec.status === undefined) mappingGaps.push('Legacy specification has no explicit source status.')
  if (mapping.notes) mappingGaps.push(...mapping.notes)
  if (!materials.length && !mapping.materials) mappingGaps.push('No verified material mapping.')
  const constraints = [...(spec.rules ?? [])]
  if (spec.paletteScopeWarning) constraints.push(spec.paletteScopeWarning)

  const component = {
    id,
    revision: 1,
    status,
    themeVersion,
    specPath,
    roles: [...mapping.roles].sort(),
    materials: [...materials].sort(),
    adapters,
    states,
    ...(constraints.length ? { constraints } : {}),
  }
  validateContract('component_get_Output', component)
  return {
    sourcePath,
    sourceStatus: spec.status ?? null,
    sourceMaterialTier: spec.materialTier ?? null,
    implementation: status === 'published' ? 'implemented' : 'guidance',
    adapterEvidence,
    mappingGaps,
    component,
  }
}

export function buildThemeMetadata(root = themeRoot) {
  const manifest = readJson(join(root, 'package.json'))
  const paths = publicExports(root, manifest)
  const { name: packageName, version } = manifest
  const { themeId, assets } = readThemeAssets(root, packageName, paths)
  const themeVersion = `${themeId}@${version}`
  const activeRules = readJson(join(root, 'components/composition-rules.proposal-2.json'))
  validateContract('rules_get_Output', activeRules)
  const theme = {
    themeVersion,
    palettes: assets.palettes.map(({ id }) => id),
    platforms: platforms.map((entry) => ({ ...entry })),
    ruleVersion: activeRules.ruleVersion,
    packageName,
    exports: Array.from(paths.keys()).sort(),
  }
  validateContract('theme_get_Output', theme)

  const cssPath = `${packageName}/css`
  const adapterPath = `${packageName}/components`
  const peers = sortedEntries(manifest.peerDependencies ?? {}).map(([name, range]) => ({
    name,
    range,
    optional: manifest.peerDependenciesMeta?.[name]?.optional === true,
  }))
  const packages = {
    'native-css': { packageName, version, cssPath, peers },
    'element-plus': { packageName, version, cssPath, adapterPath, peers },
  }
  for (const pkg of Object.values(packages)) validateContract('theme_package_Output', pkg)

  const css = {
    'native-css': readFileSync(join(root, paths.get(cssPath)), 'utf8').replace(/\/\*[\s\S]*?\*\//gu, ''),
    'element-plus': readFileSync(join(root, paths.get(adapterPath)), 'utf8').replace(/\/\*[\s\S]*?\*\//gu, ''),
  }
  const components = readdirSync(join(root, 'components/specs')).filter((filename) => extname(filename) === '.json').sort()
    .map((filename) => projectComponent(root, filename, packageName, themeVersion, paths, css))

  return { theme, packages, assets, components }
}

export function serializeThemeMetadata(metadata) {
  return `${JSON.stringify(metadata, null, 2)}\n`
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(join(themeRoot, outputPath), serializeThemeMetadata(buildThemeMetadata()))
}
