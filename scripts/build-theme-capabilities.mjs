/**
 * Generates lightweight theme capability adapters that reference @veyra-ui/effects.
 *
 * - Reads packages/effects/registry.json
 * - Discovers every packages/theme-* directory with a capabilities.config.json
 * - Resolves transitive dependencies (e.g. magnetic -> pointer-track)
 * - Validates theme parameter overrides against each capability's parameterContract
 * - Emits thin ESM/CSS/d.mts adapters into each theme's dist/ importing ONLY
 *   the required subpaths from @veyra-ui/effects (zero inlined engine/CSS duplication)
 *
 * Run: node scripts/build-theme-capabilities.mjs [--check]
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  detectCapabilityConflicts,
  resolveCapabilityClosure,
  resolveCapabilityParams,
} from '../packages/effects/src/registry-utils.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const effectsRoot = join(root, 'packages/effects')
const packagesRoot = join(root, 'packages')
const checkMode = process.argv.includes('--check')

const EFFECTS_PKG = JSON.parse(readFileSync(join(effectsRoot, 'package.json'), 'utf8'))
const EFFECTS_PKG_NAME = EFFECTS_PKG.name // '@veyra-ui/effects'

const EXPORT_MAP = {
  'interaction-motion.behavior.pointer-track': {
    subpath: 'pointer-track',
    exports: ['attachPointerTrack', 'prefersReducedMotion', 'POINTER_TRACK_DEFAULTS'],
  },
  'interaction-motion.behavior.edge-snap-drag': {
    subpath: 'edge-snap-drag',
    cssSubpath: 'edge-snap-drag.css',
    exports: ['attachEdgeSnapDrag', 'EDGE_SNAP_DRAG_DEFAULTS'],
    bindHelper: { name: 'attachThemeEdgeSnapDrag', fn: 'attachEdgeSnapDrag' },
  },
  'interaction-motion.behavior.shelf-scroll': {
    subpath: 'shelf-scroll',
    cssSubpath: 'shelf-scroll.css',
    exports: ['attachShelfScroll', 'SHELF_SCROLL_DEFAULTS'],
    bindHelper: { name: 'attachThemeShelfScroll', fn: 'attachShelfScroll' },
  },
  'interaction-motion.pattern.drag-sort': {
    subpath: 'drag-sort',
    cssSubpath: 'drag-sort.css',
    exports: ['attachDragSort', 'DRAG_SORT_DEFAULTS'],
    bindHelper: { name: 'attachThemeDragSort', fn: 'attachDragSort' },
  },
  'interaction-motion.basic.stagger-motion': {
    subpath: 'stagger-motion',
    cssSubpath: 'stagger-motion.css',
    exports: ['attachStaggerMotion', 'STAGGER_MOTION_DEFAULTS'],
    bindHelper: { name: 'attachThemeStaggerMotion', fn: 'attachStaggerMotion' },
  },
  'interaction-motion.basic.marquee': {
    subpath: 'marquee',
    cssSubpath: 'marquee.css',
    exports: ['attachMarquee', 'MARQUEE_DEFAULTS'],
    bindHelper: { name: 'attachThemeMarquee', fn: 'attachMarquee' },
  },
  'interaction-motion.micro.press-ripple': {
    subpath: 'press-ripple',
    cssSubpath: 'press-ripple.css',
    exports: ['attachPressRipple', 'PRESS_RIPPLE_DEFAULTS'],
    bindHelper: { name: 'attachThemePressRipple', fn: 'attachPressRipple' },
  },
  'interaction-motion.micro.goo-indicator': {
    subpath: 'goo-indicator',
    cssSubpath: 'goo-indicator.css',
    exports: ['attachGooIndicator', 'mountGooIndicator', 'GOO_INDICATOR_DEFAULTS'],
    bindHelper: { name: 'attachThemeGooIndicator', fn: 'attachGooIndicator' },
  },
  'interaction-motion.physics.magnetic': {
    subpath: 'magnetic',
    cssSubpath: 'magnetic.css',
    exports: ['attachMagnetic', 'computeMagneticTarget', 'stepMagneticSpring', 'MAGNETIC_DEFAULTS'],
    bindHelper: { name: 'attachThemeMagnetic', fn: 'attachMagnetic' },
  },
  'interaction-motion.physics.spring': {
    subpath: 'spring',
    cssSubpath: 'spring.css',
    exports: ['attachSpring', 'computeDampingRatio', 'stepHarmonicSpring', 'SPRING_DEFAULTS'],
    bindHelper: { name: 'attachThemeSpring', fn: 'attachSpring' },
  },
  'interaction-motion.transition.flip-transition': {
    subpath: 'flip-transition',
    cssSubpath: 'flip-transition.css',
    exports: ['attachFlipTransition', 'FLIP_TRANSITION_DEFAULTS'],
    bindHelper: { name: 'attachThemeFlipTransition', fn: 'attachFlipTransition' },
  },
  'interaction-motion.scroll.scroll-reveal': {
    subpath: 'scroll-reveal',
    cssSubpath: 'scroll-reveal.css',
    exports: ['attachScrollReveal', 'SCROLL_REVEAL_DEFAULTS'],
    bindHelper: { name: 'attachThemeScrollReveal', fn: 'attachScrollReveal' },
  },
  'interaction-motion.text.text-scramble': {
    subpath: 'text-scramble',
    cssSubpath: 'text-scramble.css',
    exports: ['attachTextScramble', 'TEXT_SCRAMBLE_DEFAULTS'],
    bindHelper: { name: 'attachThemeTextScramble', fn: 'attachTextScramble' },
  },
  'interaction-motion.lighting.pointer-glow': {
    subpath: 'pointer-glow',
    cssSubpath: 'pointer-glow.css',
    exports: ['attachPointerGlow', 'POINTER_GLOW_DEFAULTS'],
    bindHelper: { name: 'attachThemePointerGlow', fn: 'attachPointerGlow' },
  },
  'interaction-motion.lighting.lumen-rim': {
    subpath: 'lumen-rim',
    cssSubpath: 'lumen-rim.css',
    exports: ['attachLumenRim', 'createRoundedPerimeter', 'LUMEN_RIM_DEFAULTS'],
    bindHelper: { name: 'attachThemeLumenRim', fn: 'attachLumenRim' },
  },
  'interaction-motion.lighting.border-beam': {
    subpath: 'border-beam',
    cssSubpath: 'border-beam.css',
    exports: ['applyBorderBeamConfig', 'BORDER_BEAM_DEFAULTS'],
    bindHelper: { name: 'applyThemeBorderBeam', fn: 'applyBorderBeamConfig' },
  },
  'interaction-motion.lighting.scan-light': {
    subpath: 'scan-light',
    cssSubpath: 'scan-light.css',
    exports: ['applyScanLightConfig', 'SCAN_LIGHT_DEFAULTS'],
    bindHelper: { name: 'applyThemeScanLight', fn: 'applyScanLightConfig' },
  },
  'interaction-motion.lighting.laser-glow': {
    subpath: 'laser-glow',
    cssSubpath: 'laser-glow.css',
    exports: ['applyLaserGlowConfig', 'LASER_GLOW_DEFAULTS'],
    bindHelper: { name: 'applyThemeLaserGlow', fn: 'applyLaserGlowConfig' },
  },
  'interaction-motion.material.liquid-refraction': {
    subpath: 'liquid-refraction',
    cssSubpath: 'liquid-refraction.css',
    exports: ['attachLiquidRefraction', 'LIQUID_REFRACTION_DEFAULTS'],
    bindHelper: { name: 'attachThemeLiquidRefraction', fn: 'attachLiquidRefraction' },
  },
  'interaction-motion.particle.particle-field': {
    subpath: 'particle-field',
    exports: ['attachParticleField'],
    bindHelper: { name: 'attachThemeParticleField', fn: 'attachParticleField' },
  },
  'interaction-motion.particle.particle-burst': {
    subpath: 'particle-burst',
    cssSubpath: 'particle-burst.css',
    exports: ['attachParticleBurst', 'PARTICLE_BURST_DEFAULTS'],
    bindHelper: { name: 'attachThemeParticleBurst', fn: 'attachParticleBurst' },
  },
  'interaction-motion.spatial.tilt-3d': {
    subpath: 'tilt-3d',
    cssSubpath: 'tilt-3d.css',
    exports: ['attachTilt3D', 'TILT_3D_DEFAULTS'],
    bindHelper: { name: 'attachThemeTilt3D', fn: 'attachTilt3D' },
  },
}

const registry = JSON.parse(readFileSync(join(effectsRoot, 'registry.json'), 'utf8'))
const allCapabilityIds = registry.capabilities.map(cap => cap.id)

function sha256(content) {
  return createHash('sha256').update(content).digest('hex')
}

export async function buildAllThemeCapabilities({ write = true } = {}) {
  const themeDirs = readdirSync(packagesRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
    .map(entry => entry.name)
    .sort()

  const results = []

  for (const dir of themeDirs) {
    const themeRoot = join(packagesRoot, dir)
    const configPath = join(themeRoot, 'capabilities.config.json')
    if (!existsSync(configPath)) continue

    const themePkg = JSON.parse(readFileSync(join(themeRoot, 'package.json'), 'utf8'))
    if (!themePkg.dependencies?.[EFFECTS_PKG_NAME]) {
      throw new Error(`${dir}/package.json must declare "${EFFECTS_PKG_NAME}" in dependencies.`)
    }

    const config = JSON.parse(readFileSync(configPath, 'utf8'))
    const requestedIds = config.capabilities.map(item => item.id)
    const closure = resolveCapabilityClosure(registry, requestedIds)
    const closureIds = closure.map(cap => cap.id)
    const directSet = new Set(requestedIds)
    const transitiveIds = closureIds.filter(id => !directSet.has(id))
    const excludedIds = allCapabilityIds.filter(id => !closureIds.includes(id))

    const resolvedConfigs = {}
    const paramErrors = []
    for (const binding of config.capabilities) {
      const cap = closure.find(item => item.id === binding.id)
      const { params, errors } = resolveCapabilityParams(cap, binding.params ?? {})
      paramErrors.push(...errors)
      resolvedConfigs[binding.id] = {
        id: binding.id,
        version: cap.version,
        designSource: binding.designSource,
        implementationSource: 'shared',
        carriers: binding.carriers ?? cap.applicableCarriers,
        params,
        notes: binding.notes ?? '',
      }
    }
    if (paramErrors.length) {
      throw new Error(`Invalid capability params in ${dir}:\n${paramErrors.join('\n')}`)
    }

    // Verify registry.usedByThemes stays synchronized with theme configs.
    for (const cap of closure) {
      if (!cap.usedByThemes.includes(config.themeId)) {
        throw new Error(
          `Shared capability ${cap.id} is used by "${config.themeId}" (direct or transitive) but missing from packages/effects/registry.json usedByThemes.`,
        )
      }
    }

    const conflicts = detectCapabilityConflicts(registry, requestedIds)

    // Emit thin ESM adapter importing ONLY capabilities in closure via @veyra-ui/effects subpaths.
    const importLines = []
    const reexportLines = []
    const helperLines = []
    const dtsReexportLines = []
    const cssImports = []
    const presetObject = Object.fromEntries(
      Object.entries(resolvedConfigs).map(([id, entry]) => [id, entry.params]),
    )

    const adaptedPresets = {}
    for (const [capId, rawParams] of Object.entries(config.adaptedPresets ?? {})) {
      const cap = registry.capabilities.find(item => item.id === capId)
      if (!cap) {
        paramErrors.push(`Unknown capability in adaptedPresets: ${capId}`)
        continue
      }
      const { params, errors } = resolveCapabilityParams(cap, rawParams ?? {})
      paramErrors.push(...errors)
      adaptedPresets[capId] = params
    }
    if (paramErrors.length) {
      throw new Error(`Invalid capability params in ${dir}:\n${paramErrors.join('\n')}`)
    }

    const allThemePresets = {
      ...adaptedPresets,
      ...presetObject,
    }

    for (const cap of closure) {
      const spec = EXPORT_MAP[cap.id]
      if (!spec) throw new Error(`No export mapping for capability: ${cap.id}`)
      const specifier = `${EFFECTS_PKG_NAME}/${spec.subpath}`
      importLines.push(`import { ${spec.exports.join(', ')} } from ${JSON.stringify(specifier)}`)
      reexportLines.push(`export { ${spec.exports.join(', ')} }`)
      dtsReexportLines.push(`export { ${spec.exports.join(', ')} } from ${JSON.stringify(specifier)};`)
      if (spec.bindHelper && resolvedConfigs[cap.id]) {
        helperLines.push(
          `export function ${spec.bindHelper.name}(element, overrides = {}) {`,
          `  return ${spec.bindHelper.fn}(element, { ...THEME_CAPABILITY_PRESETS[${JSON.stringify(cap.id)}], ...overrides })`,
          `}`,
        )
      }
      if (cap.entrypoints.css) {
        if (!spec.cssSubpath) throw new Error(`Missing cssSubpath in EXPORT_MAP for capability: ${cap.id}`)
        cssImports.push(`@import '${EFFECTS_PKG_NAME}/${spec.cssSubpath}';`)
      }
    }

    const jsOutput = [
      `/* Thin capability adapter for theme "${config.themeId}" — generated by scripts/build-theme-capabilities.mjs.`,
      ` * References ${EFFECTS_PKG_NAME} on demand without inlining shared engine source. Do not edit by hand. */`,
      ...importLines,
      '',
      `export const THEME_ID = ${JSON.stringify(config.themeId)}`,
      `export const EFFECTS_PACKAGE = ${JSON.stringify(EFFECTS_PKG_NAME)}`,
      `export const THEME_CAPABILITY_PRESETS = Object.freeze(${JSON.stringify(presetObject)})`,
      `export const THEME_ALL_PRESETS = Object.freeze(${JSON.stringify(allThemePresets)})`,
      `export const THEME_CAPABILITY_BINDINGS = Object.freeze(${JSON.stringify(resolvedConfigs)})`,
      `export const RESOLVED_CAPABILITY_IDS = Object.freeze(${JSON.stringify(closureIds)})`,
      `export const CAPABILITY_CONFLICTS = Object.freeze(${JSON.stringify(conflicts)})`,
      '',
      ...reexportLines,
      ...helperLines,
      '',
    ].join('\n')

    const cssOutput = [
      `/* Theme capability stylesheet adapter for "${config.themeId}" — generated by scripts/build-theme-capabilities.mjs.`,
      ` * Imports runtime styles on demand from ${EFFECTS_PKG_NAME} without duplicating CSS rules. Do not edit by hand. */`,
      ...cssImports,
      '',
    ].join('\n')

    const manifestOutput = JSON.stringify(
      {
        schemaVersion: '2.0.0',
        deliveryMode: 'external-package',
        effectsPackage: EFFECTS_PKG_NAME,
        effectsVersion: EFFECTS_PKG.version,
        themeId: config.themeId,
        directCapabilities: requestedIds,
        transitiveDependencies: transitiveIds,
        resolvedCapabilities: closureIds,
        excludedCapabilities: excludedIds,
        conflicts,
        presets: presetObject,
        allPresets: allThemePresets,
        artifacts: {
          js: { path: 'dist/capabilities.mjs', bytes: Buffer.byteLength(jsOutput, 'utf8'), sha256: sha256(jsOutput) },
          css: { path: 'dist/capabilities.css', bytes: Buffer.byteLength(cssOutput, 'utf8'), sha256: sha256(cssOutput) },
        },
      },
      null,
      2,
    ) + '\n'

    const dtsOutput = [
      `import type { CapabilityHandle } from ${JSON.stringify(EFFECTS_PKG_NAME)};`,
      ...dtsReexportLines,
      '',
      `export declare const THEME_ID: ${JSON.stringify(config.themeId)};`,
      `export declare const EFFECTS_PACKAGE: ${JSON.stringify(EFFECTS_PKG_NAME)};`,
      `export declare const RESOLVED_CAPABILITY_IDS: readonly string[];`,
      `export declare const CAPABILITY_CONFLICTS: readonly Array<{ pair: [string, string]; kind: string; condition: string; note: string }>;`,
      `export declare const THEME_CAPABILITY_PRESETS: ${JSON.stringify(presetObject, null, 2)};`,
      `export declare const THEME_ALL_PRESETS: Record<string, Record<string, unknown>>;`,
      `export declare const THEME_CAPABILITY_BINDINGS: Record<string, { id: string; version: string; designSource: 'reconstructed' | 'adapted' | 'derived'; implementationSource: 'shared'; carriers: string[]; params: Record<string, unknown>; notes: string }>;`,
      ...closure.flatMap(cap => {
        const spec = EXPORT_MAP[cap.id]
        const lines = []
        if (spec?.bindHelper && resolvedConfigs[cap.id]) {
          lines.push(`export declare function ${spec.bindHelper.name}(element: HTMLElement | null, overrides?: Record<string, unknown>): CapabilityHandle;`)
        }
        return lines
      }),
      '',
    ].join('\n')

    const distDir = join(themeRoot, 'dist')
    const outputs = [
      [join(distDir, 'capabilities.mjs'), jsOutput],
      [join(distDir, 'capabilities.d.mts'), dtsOutput],
      [join(distDir, 'capabilities.css'), cssOutput],
      [join(distDir, 'capabilities-manifest.json'), manifestOutput],
    ]

    // Themes expose ./icons as a thin re-export of the icon set they already
    // depend on. Emitting it here keeps dist/ reproducible on a fresh clone —
    // when it was created by hand, showcase typecheck failed in CI only.
    if (themePkg.exports?.['./icons']) {
      const iconsReexport = "export * from '@element-plus/icons-vue'\n"
      outputs.push(
        [join(distDir, 'icons.mjs'), iconsReexport],
        [join(distDir, 'icons.d.mts'), iconsReexport],
      )
    }

    if (write) {
      mkdirSync(distDir, { recursive: true })
      for (const [filePath, content] of outputs) writeFileSync(filePath, content)
    } else {
      for (const [filePath, content] of outputs) {
        // `dist/` is not committed, so a fresh clone has nothing to compare
        // against until the theme package has been built once.
        if (!existsSync(filePath)) continue
        if (readFileSync(filePath, 'utf8') !== content) {
          throw new Error(
            `${filePath} is out of sync with packages/effects/registry.json or capabilities.config.json. Run node scripts/build-theme-capabilities.mjs.`,
          )
        }
      }
    }

    results.push({
      dir,
      themeId: config.themeId,
      effectsPackage: EFFECTS_PKG_NAME,
      resolvedCapabilities: closureIds,
      transitiveDependencies: transitiveIds,
      excludedCapabilities: excludedIds,
      jsBytes: Buffer.byteLength(jsOutput, 'utf8'),
      cssBytes: Buffer.byteLength(cssOutput, 'utf8'),
    })
  }

  return results
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const results = await buildAllThemeCapabilities({ write: !checkMode })
  if (checkMode) {
    console.log(`Theme capability adapters are current (${results.length} themes, referencing ${EFFECTS_PKG_NAME})`)
  } else {
    console.log('Theme capability adapters written:')
    console.log(JSON.stringify(results, null, 2))
  }
}
