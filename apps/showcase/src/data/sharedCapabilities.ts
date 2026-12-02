import registryJson from '@veyra-ui/effects/registry'
import flatGlassManifest from '@veyra-ui/theme-flat-glass/capabilities/manifest'
import softReliefManifest from '@veyra-ui/theme-soft-relief/capabilities/manifest'
import { INTERACTION_SUBCATEGORIES, type BilingualText, type SidebarDirectoryGroup } from './themeTaxonomy'

export type ParameterGroupId = 'trigger' | 'motion' | 'visual' | 'timing' | 'spatial' | 'advanced'

export interface ParameterVisibleWhen {
  param: string
  equals?: string | number | boolean
  notEquals?: string | number | boolean
  in?: Array<string | number | boolean>
}

export interface ParameterSchemaField {
  type: 'number' | 'string' | 'color' | 'boolean'
  control: 'slider' | 'number' | 'color' | 'select' | 'segmented' | 'switch' | 'text' | 'easing'
  label: BilingualText
  default: number | string | boolean
  unit?: string
  min?: number
  max?: number
  step?: number
  enum?: string[]
  enumLabels?: Record<string, BilingualText>
  description: BilingualText
  constraint?: string
  group?: ParameterGroupId
  order?: number
  advanced?: boolean
  visibleWhen?: ParameterVisibleWhen
}

export interface CapabilityPreset {
  id: string
  name: BilingualText
  description: BilingualText
  params: Record<string, number | string | boolean>
}

export interface SharedCapabilityRecord {
  id: string
  category: string
  subcategoryId: string
  subcategory: BilingualText
  name: BilingualText
  description: BilingualText
  scenarios?: BilingualText
  designSource: 'original' | 'reconstructed' | 'adapted'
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

export const PARAMETER_GROUP_ORDER: readonly ParameterGroupId[] = [
  'trigger',
  'motion',
  'spatial',
  'timing',
  'visual',
  'advanced',
]

export const PARAMETER_GROUP_LABELS: Record<ParameterGroupId, BilingualText> = {
  trigger: { zh: '触发条件', en: 'Trigger' },
  motion: { zh: '运动与物理', en: 'Motion & Physics' },
  spatial: { zh: '空间与几何', en: 'Spatial & Geometry' },
  timing: { zh: '时间与缓动', en: 'Timing & Easing' },
  visual: { zh: '视觉与色彩', en: 'Visual & Color' },
  advanced: { zh: '高级设置', en: 'Advanced' },
}

export function inferParameterGroup(key: string, field: ParameterSchemaField): ParameterGroupId {
  if (field.group) return field.group
  if (field.advanced) return 'advanced'
  if (field.type === 'color' || /color|opacity|blend|glare|wash|glow/i.test(key)) return 'visual'
  if (/duration|delay|stagger|speed|easing|lead|tail|hold|lifetime/i.test(key)) return 'timing'
  if (/range|radius|distance|width|size|length|spread|inset|padding|perspective|depth|gap/i.test(key)) return 'spatial'
  if (/stiffness|damping|mass|strength|gravity|refraction|frequency|tilt|scale|velocity/i.test(key)) return 'motion'
  return 'trigger'
}

export function isParameterVisible(
  field: ParameterSchemaField,
  values: Record<string, unknown>,
): boolean {
  const rule = field.visibleWhen
  if (!rule) return true
  const current = values[rule.param]
  if (rule.equals !== undefined && current !== rule.equals) return false
  if (rule.notEquals !== undefined && current === rule.notEquals) return false
  if (rule.in && !rule.in.includes(current as string | number | boolean)) return false
  return true
}

export function isColorParameter(key: string, field: ParameterSchemaField): boolean {
  return field.type === 'color' || field.control === 'color' || /Color$|^color$/i.test(key)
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
  allPresets: Record<string, Record<string, unknown>>
  artifacts: {
    js: { path: string; bytes: number; sha256: string }
    css: { path: string; bytes: number; sha256: string }
  }
}

export const SHARED_CAPABILITIES: readonly SharedCapabilityRecord[] =
  (registryJson as unknown as { capabilities: SharedCapabilityRecord[] }).capabilities

export const THEME_CAPABILITY_BUNDLES: readonly ThemeBundleRecord[] = [
  {
    ...(softReliefManifest as unknown as Omit<ThemeBundleRecord, 'packageName' | 'name' | 'route'>),
    packageName: '@veyra-ui/theme-soft-relief',
    name: { zh: '柔感浮雕（Soft Relief）', en: 'Soft Relief' },
    route: '/themes/soft-relief/components?section=interaction-motion',
  },
  {
    ...(flatGlassManifest as unknown as Omit<ThemeBundleRecord, 'packageName' | 'name' | 'route'>),
    packageName: '@veyra-ui/theme-flat-glass',
    name: { zh: '极简玻璃（Dark Minimal Glass）', en: 'Dark Minimal Glass' },
    route: '/themes/flat-glass/components?section=interaction-motion',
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

export function applyColorOverrideToParams(
  cap: SharedCapabilityRecord,
  params: Record<string, unknown>,
  primaryHex?: string,
  secondaryHex?: string,
): Record<string, unknown> {
  if (!primaryHex) return params
  const next = { ...params }
  for (const [key, field] of Object.entries(cap.parameterContract)) {
    if (!isColorParameter(key, field)) continue
    if (key === 'secondaryColor' && secondaryHex) {
      next[key] = secondaryHex
    } else if (key === 'highlightColor') {
      // Keep specular laser highlight bright/translucent unless explicitly dark
      next[key] = params[key] ?? field.default
    } else {
      next[key] = primaryHex
    }
  }
  return next
}

export function getThemeAdaptedParams(
  themeId: string,
  cap: SharedCapabilityRecord,
  primaryHex?: string,
  secondaryHex?: string,
): Record<string, unknown> | null {
  const bundle = getThemeBundle(themeId)
  if (!bundle) return null
  const raw = bundle.allPresets?.[cap.id] ?? bundle.presets?.[cap.id]
  if (!raw) return null
  const merged = {
    ...getDefaultParams(cap),
    ...raw,
  }
  return applyColorOverrideToParams(cap, merged, primaryHex, secondaryHex)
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

export function buildSidebarGroupsForAdaptedCapabilities(
  allPresets: Record<string, Record<string, unknown>>,
  locale: string,
  query = '',
): SidebarDirectoryGroup[] {
  const isZh = locale === 'zh-CN'
  const q = query.trim().toLowerCase()
  const adapted = SHARED_CAPABILITIES.filter(cap => Boolean(allPresets[cap.id]))
  return INTERACTION_SUBCATEGORIES
    .map(sub => {
      const items = adapted
        .filter(cap => {
          if (cap.subcategoryId !== sub.id) return false
          if (q) {
            return [cap.name.zh, cap.name.en, cap.description.zh, cap.description.en, cap.id]
              .some(t => t.toLowerCase().includes(q))
          }
          return true
        })
        .map(cap => ({
          id: cap.id.replace(/\./g, '-'),
          assetId: cap.id,
          label: isZh ? cap.name.zh : cap.name.en,
        }))
      return {
        id: sub.id,
        label: isZh ? sub.name.zh : sub.name.en,
        count: items.length,
        items,
      }
    })
    .filter(group => group.items.length > 0)
}

const HELPER_NAME_BY_ID: Record<string, { raw: string; theme: string; subpath: string }> = {
  'interaction-motion.behavior.pointer-track': { raw: 'attachPointerTrack', theme: 'attachPointerTrack', subpath: 'pointer-track' },
  'interaction-motion.behavior.edge-snap-drag': { raw: 'attachEdgeSnapDrag', theme: 'attachThemeEdgeSnapDrag', subpath: 'edge-snap-drag' },
  'interaction-motion.pattern.drag-sort': { raw: 'attachDragSort', theme: 'attachThemeDragSort', subpath: 'drag-sort' },
  'interaction-motion.basic.stagger-motion': { raw: 'attachStaggerMotion', theme: 'attachThemeStaggerMotion', subpath: 'stagger-motion' },
  'interaction-motion.micro.press-ripple': { raw: 'attachPressRipple', theme: 'attachThemePressRipple', subpath: 'press-ripple' },
  'interaction-motion.micro.goo-indicator': { raw: 'attachGooIndicator', theme: 'attachThemeGooIndicator', subpath: 'goo-indicator' },
  'interaction-motion.physics.magnetic': { raw: 'attachMagnetic', theme: 'attachThemeMagnetic', subpath: 'magnetic' },
  'interaction-motion.physics.spring': { raw: 'attachSpring', theme: 'attachThemeSpring', subpath: 'spring' },
  'interaction-motion.transition.flip-transition': { raw: 'attachFlipTransition', theme: 'attachThemeFlipTransition', subpath: 'flip-transition' },
  'interaction-motion.scroll.scroll-reveal': { raw: 'attachScrollReveal', theme: 'attachThemeScrollReveal', subpath: 'scroll-reveal' },
  'interaction-motion.text.text-scramble': { raw: 'attachTextScramble', theme: 'attachThemeTextScramble', subpath: 'text-scramble' },
  'interaction-motion.lighting.pointer-glow': { raw: 'attachPointerGlow', theme: 'attachThemePointerGlow', subpath: 'pointer-glow' },
  'interaction-motion.lighting.lumen-rim': { raw: 'attachLumenRim', theme: 'attachThemeLumenRim', subpath: 'lumen-rim' },
  'interaction-motion.lighting.border-beam': { raw: 'applyBorderBeamConfig', theme: 'applyThemeBorderBeam', subpath: 'border-beam' },
  'interaction-motion.lighting.scan-light': { raw: 'applyScanLightConfig', theme: 'applyThemeScanLight', subpath: 'scan-light' },
  'interaction-motion.lighting.laser-glow': { raw: 'applyLaserGlowConfig', theme: 'applyThemeLaserGlow', subpath: 'laser-glow' },
  'interaction-motion.material.liquid-refraction': { raw: 'attachLiquidRefraction', theme: 'attachThemeLiquidRefraction', subpath: 'liquid-refraction' },
  'interaction-motion.particle.particle-field': { raw: 'attachParticleField', theme: 'attachThemeParticleField', subpath: 'particle-field' },
  'interaction-motion.particle.particle-burst': { raw: 'attachParticleBurst', theme: 'attachThemeParticleBurst', subpath: 'particle-burst' },
  'interaction-motion.spatial.tilt-3d': { raw: 'attachTilt3D', theme: 'attachThemeTilt3D', subpath: 'tilt-3d' },
  'interaction-motion.basic.marquee': { raw: 'attachMarquee', theme: 'attachThemeMarquee', subpath: 'marquee' },
  'interaction-motion.behavior.shelf-scroll': { raw: 'attachShelfScroll', theme: 'attachThemeShelfScroll', subpath: 'shelf-scroll' },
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

export function getEffectSubpath(capId: string): string {
  return HELPER_NAME_BY_ID[capId]?.subpath ?? capId.split('.').pop() ?? 'index'
}

export function buildStandaloneUsageCode(
  cap: SharedCapabilityRecord,
  params: Record<string, unknown>,
): string {
  const helper = HELPER_NAME_BY_ID[cap.id] ?? { raw: 'attachCapability', theme: 'attachCapability', subpath: 'index' }
  const formattedParams = JSON.stringify(params, null, 2)
  const cssImport = cap.entrypoints.css
    ? `import '@veyra-ui/effects/${helper.subpath}.css'\n`
    : ''
  return `// pnpm add @veyra-ui/effects (independent — zero theme dependency)
${cssImport}import { ${helper.raw} } from '@veyra-ui/effects/${helper.subpath}'

const detach = ${helper.raw}(element, ${formattedParams})

onBeforeUnmount(() => detach())`
}

export function buildUsageCode(
  cap: SharedCapabilityRecord,
  params: Record<string, unknown>,
  targetThemeId?: string,
): string {
  const helper = HELPER_NAME_BY_ID[cap.id] ?? { raw: 'attachCapability', theme: 'attachCapability', subpath: 'index' }
  const bundle = targetThemeId ? getThemeBundle(targetThemeId) : undefined
  const formattedParams = JSON.stringify(params, null, 2)

  if (bundle && bundle.directCapabilities.includes(cap.id)) {
    return `// Optional ${bundle.packageName} preset shorthand
import '${bundle.packageName}/css'
import '${bundle.packageName}/capabilities/css'
import { ${helper.theme} } from '${bundle.packageName}/capabilities'

const detach = ${helper.theme}(element, ${formattedParams})

onBeforeUnmount(() => detach())`
  }

  return buildStandaloneUsageCode(cap, params)
}
