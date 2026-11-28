import registryJson from '../../../../packages/shared-capabilities/registry.json'
import flatGlassManifest from '../../../../packages/theme-flat-glass/dist/capabilities-manifest.json'
import liquidGlassManifest from '../../../../packages/theme-liquid-glass/dist/capabilities-manifest.json'
import type { BilingualText } from './themeTaxonomy'

export interface ParameterSchemaField {
  type: 'number' | 'string' | 'color' | 'boolean'
  control: 'slider' | 'number' | 'color' | 'select' | 'segmented' | 'switch' | 'text'
  label: BilingualText
  default: unknown
  unit?: string
  min?: number
  max?: number
  step?: number
  enum?: string[]
  enumLabels?: Record<string, BilingualText>
  description: BilingualText
  constraint?: string
}

export interface CapabilityPreset {
  id: string
  name: BilingualText
  description: BilingualText
  params: Record<string, unknown>
}

export interface SharedCapabilityRecord {
  id: string
  category: string
  subcategoryId: string
  subcategory: BilingualText
  name: BilingualText
  description: BilingualText
  version: string
  entrypoints: { js?: string; css?: string }
  triggers: string[]
  motionModel: string
  parameterContract: Record<string, ParameterSchemaField>
  presets: CapabilityPreset[]
  applicableCarriers: string[]
  dependencies: string[]
  usedByThemes: string[]
  compositionConstraints: Array<{
    conflictWith: string
    kind: string
    condition: string
    note: string
  }>
  fallbackStrategy: {
    reducedMotion: string
    touchDevice: string
    noJs: string
  }
  lifecycle: {
    attachApi: string
    cleanupNote: BilingualText
  }
  compatibility: {
    frameworks: string[]
    browsers: string
    externalPeers: string[]
  }
}

export interface ThemeBundleRecord {
  themeId: string
  packageName: string
  name: BilingualText
  route: string
  directCapabilities: string[]
  transitiveDependencies: string[]
  resolvedCapabilities: string[]
  excludedCapabilities: string[]
  presets: Record<string, Record<string, unknown>>
  artifacts: {
    js: { path: string; bytes: number; sha256: string }
    css: { path: string; bytes: number; sha256: string }
  }
}

export const SHARED_CAPABILITIES: readonly SharedCapabilityRecord[] =
  (registryJson as unknown as { capabilities: SharedCapabilityRecord[] }).capabilities

export const THEME_CAPABILITY_BUNDLES: readonly ThemeBundleRecord[] = [
  {
    ...flatGlassManifest,
    packageName: '@veyra-ui/theme-flat-glass',
    name: { zh: '极简深色玻璃（Flat Glass）', en: 'Dark Minimal Glass' },
    route: '/themes/flat-glass/components?section=interaction-motion',
  },
  {
    ...liquidGlassManifest,
    packageName: '@veyra-ui/theme-liquid-glass',
    name: { zh: '液态玻璃（Liquid Glass）', en: 'Liquid Glass' },
    route: '/themes/liquid-glass/components?section=interaction-motion',
  },
]

export function getCapabilityById(id: string): SharedCapabilityRecord | undefined {
  return SHARED_CAPABILITIES.find(cap => cap.id === id)
}

export function getDefaultParams(cap: SharedCapabilityRecord): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, field] of Object.entries(cap.parameterContract)) {
    result[key] = field.default
  }
  return result
}

export function getThemeBundle(themeId: string): ThemeBundleRecord | undefined {
  return THEME_CAPABILITY_BUNDLES.find(bundle => bundle.themeId === themeId)
}

export function getThemeReferencesForCapability(capId: string) {
  return THEME_CAPABILITY_BUNDLES
    .filter(bundle => bundle.directCapabilities.includes(capId) || bundle.transitiveDependencies.includes(capId))
    .map(bundle => ({
      themeId: bundle.themeId,
      packageName: bundle.packageName,
      name: bundle.name,
      route: bundle.route,
      mode: bundle.directCapabilities.includes(capId) ? ('direct' as const) : ('transitive' as const),
      params: bundle.presets[capId] ?? null,
    }))
}

const HELPER_NAME_BY_ID: Record<string, { raw: string; theme: string }> = {
  'interaction-motion.behavior.pointer-track': { raw: 'attachPointerTrack', theme: 'attachPointerTrack' },
  'interaction-motion.physics.magnetic': { raw: 'attachMagnetic', theme: 'attachThemeMagnetic' },
  'interaction-motion.physics.spring': { raw: 'attachSpring', theme: 'attachThemeSpring' },
  'interaction-motion.lighting.pointer-glow': { raw: 'attachPointerGlow', theme: 'attachThemePointerGlow' },
  'interaction-motion.lighting.scan-light': { raw: 'applyScanLightConfig', theme: 'applyThemeScanLight' },
  'interaction-motion.lighting.laser-glow': { raw: 'applyLaserGlowConfig', theme: 'applyThemeLaserGlow' },
}

export function buildParameterInterfaceCode(cap: SharedCapabilityRecord): string {
  const lines = Object.entries(cap.parameterContract).map(([key, def]) => {
    const tsType = def.enum
      ? def.enum.map(v => `'${v}'`).join(' | ')
      : def.type === 'color'
        ? 'string'
        : def.type
    const unitHint = def.unit ? ` (${def.unit})` : ''
    return `  /** ${def.description.en}${unitHint} */\n  ${key}?: ${tsType}`
  })
  return `export interface CapabilityParams {\n${lines.join('\n')}\n}`
}

export function buildUsageCode(
  cap: SharedCapabilityRecord,
  params: Record<string, unknown>,
  targetThemeId?: string,
): string {
  const helper = HELPER_NAME_BY_ID[cap.id] ?? { raw: 'attachCapability', theme: 'attachCapability' }
  const bundle = targetThemeId ? getThemeBundle(targetThemeId) : undefined
  const formattedParams = JSON.stringify(params, null, 2)

  if (bundle && bundle.directCapabilities.includes(cap.id)) {
    return `import '${bundle.packageName}/css'
import '${bundle.packageName}/capabilities/css'
import { ${helper.theme} } from '${bundle.packageName}/capabilities'

// Bundled inside ${bundle.packageName} — no extra shared capability install required.
const detach = ${helper.theme}(element, ${formattedParams})

// Clean up listeners, timers and CSS variables on unmount:
onBeforeUnmount(() => detach())`
  }

  const cssImport = cap.entrypoints.css
    ? `import '@veyra-ui/theme-flat-glass/capabilities/css'\n`
    : ''
  return `${cssImport}import { ${helper.raw} } from '@veyra-ui/theme-flat-glass/capabilities'

const detach = ${helper.raw}(element, ${formattedParams})

// Always release listeners and animation frames on unmount:
onBeforeUnmount(() => detach())`
}

export function buildThemeConfigPatch(
  cap: SharedCapabilityRecord,
  params: Record<string, unknown>,
  targetThemeId: string,
): string {
  return JSON.stringify(
    {
      targetFile: `packages/theme-${targetThemeId}/capabilities.config.json`,
      capabilityEntry: {
        id: cap.id,
        designSource: 'derived',
        params,
        carriers: cap.applicableCarriers,
      },
    },
    null,
    2,
  )
}
