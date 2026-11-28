/**
 * Builds self-contained theme capability bundles from @veyra-ui/shared-capabilities.
 *
 * - Reads packages/shared-capabilities/registry.json
 * - Discovers every packages/theme-* directory with a capabilities.config.json
 * - Resolves transitive dependencies (e.g. magnetic -> pointer-track)
 * - Validates theme parameter overrides against each capability's parameterContract
 * - Tree-shakes & inlines ONLY the required shared JS and CSS into each theme's dist/
 * - Guarantees consumers NEVER need to install @veyra-ui/shared-capabilities
 *
 * Run: node scripts/build-theme-capabilities.mjs [--check]
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build as esbuild } from 'esbuild'
import {
  detectCapabilityConflicts,
  resolveCapabilityClosure,
  resolveCapabilityParams,
} from '../packages/shared-capabilities/src/registry-utils.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const sharedRoot = join(root, 'packages/shared-capabilities')
const packagesRoot = join(root, 'packages')
const checkMode = process.argv.includes('--check')

const EXPORT_MAP = {
  'interaction-motion.behavior.pointer-track': {
    file: 'src/pointer-track.mjs',
    exports: ['attachPointerTrack', 'prefersReducedMotion', 'POINTER_TRACK_DEFAULTS'],
  },
  'interaction-motion.physics.magnetic': {
    file: 'src/magnetic.mjs',
    exports: ['attachMagnetic', 'computeMagneticTarget', 'stepMagneticSpring', 'MAGNETIC_DEFAULTS'],
    bindHelper: {
      name: 'attachThemeMagnetic',
      fn: 'attachMagnetic',
    },
  },
  'interaction-motion.physics.spring': {
    file: 'src/spring.mjs',
    exports: ['attachSpring', 'computeDampingRatio', 'stepHarmonicSpring', 'SPRING_DEFAULTS'],
    bindHelper: {
      name: 'attachThemeSpring',
      fn: 'attachSpring',
    },
  },
  'interaction-motion.lighting.pointer-glow': {
    file: 'src/pointer-glow.mjs',
    exports: ['attachPointerGlow', 'POINTER_GLOW_DEFAULTS'],
    bindHelper: {
      name: 'attachThemePointerGlow',
      fn: 'attachPointerGlow',
    },
  },
  'interaction-motion.lighting.scan-light': {
    file: 'src/scan-light.mjs',
    exports: ['applyScanLightConfig', 'SCAN_LIGHT_DEFAULTS'],
    bindHelper: {
      name: 'applyThemeScanLight',
      fn: 'applyScanLightConfig',
    },
  },
  'interaction-motion.lighting.laser-glow': {
    file: 'src/laser-glow.mjs',
    exports: ['applyLaserGlowConfig', 'LASER_GLOW_DEFAULTS'],
    bindHelper: {
      name: 'applyThemeLaserGlow',
      fn: 'applyLaserGlowConfig',
    },
  },
}

const registry = JSON.parse(readFileSync(join(sharedRoot, 'registry.json'), 'utf8'))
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
          `Shared capability ${cap.id} is used by "${config.themeId}" (direct or transitive) but missing from registry.json usedByThemes.`,
        )
      }
    }

    const conflicts = detectCapabilityConflicts(registry, requestedIds)

    // Build virtual entry importing ONLY capabilities in closure.
    const importLines = []
    const reexportLines = []
    const helperLines = []
    const presetObject = Object.fromEntries(
      Object.entries(resolvedConfigs).map(([id, entry]) => [id, entry.params]),
    )

    for (const cap of closure) {
      const spec = EXPORT_MAP[cap.id]
      if (!spec) throw new Error(`No bundler export mapping for capability: ${cap.id}`)
      const target = join(sharedRoot, spec.file).replaceAll('\\', '/')
      importLines.push(`import { ${spec.exports.join(', ')} } from ${JSON.stringify(target)}`)
      reexportLines.push(`export { ${spec.exports.join(', ')} }`)
      if (spec.bindHelper && resolvedConfigs[cap.id]) {
        helperLines.push(
          `export function ${spec.bindHelper.name}(element, overrides = {}) {`,
          `  return ${spec.bindHelper.fn}(element, { ...THEME_CAPABILITY_PRESETS[${JSON.stringify(cap.id)}], ...overrides })`,
          `}`,
        )
      }
    }

    const entrySource = [
      ...importLines,
      '',
      `export const THEME_ID = ${JSON.stringify(config.themeId)}`,
      `export const THEME_CAPABILITY_PRESETS = Object.freeze(${JSON.stringify(presetObject)})`,
      `export const THEME_CAPABILITY_BINDINGS = Object.freeze(${JSON.stringify(resolvedConfigs)})`,
      `export const RESOLVED_CAPABILITY_IDS = Object.freeze(${JSON.stringify(closureIds)})`,
      `export const CAPABILITY_CONFLICTS = Object.freeze(${JSON.stringify(conflicts)})`,
      '',
      ...reexportLines,
      ...helperLines,
      '',
    ].join('\n')

    const bundled = await esbuild({
      stdin: {
        contents: entrySource,
        resolveDir: sharedRoot,
        loader: 'js',
      },
      bundle: true,
      treeShaking: true,
      format: 'esm',
      platform: 'browser',
      target: 'es2022',
      minify: true,
      metafile: true,
      write: false,
    })

    const jsOutput = bundled.outputFiles[0].text
    if (jsOutput.includes('@veyra-ui/shared-capabilities')) {
      throw new Error(`Bundled ${dir}/dist/capabilities.mjs still contains external reference to @veyra-ui/shared-capabilities`)
    }

    // Collect ONLY CSS belonging to capabilities in closure.
    const cssParts = [
      `/* Bundled shared capabilities for theme "${config.themeId}" — generated by scripts/build-theme-capabilities.mjs. Do not edit by hand. */`,
    ]
    for (const cap of closure) {
      if (!cap.entrypoints.css) continue
      const cssFile = resolve(sharedRoot, cap.entrypoints.css)
      cssParts.push(`\n/* [${cap.id}@${cap.version}] */\n${readFileSync(cssFile, 'utf8').trim()}`)
    }
    const cssOutput = `${cssParts.join('\n')}\n`

    const manifestOutput = JSON.stringify(
      {
        schemaVersion: '1.0.0',
        themeId: config.themeId,
        directCapabilities: requestedIds,
        transitiveDependencies: transitiveIds,
        resolvedCapabilities: closureIds,
        excludedCapabilities: excludedIds,
        conflicts,
        presets: presetObject,
        artifacts: {
          js: { path: 'dist/capabilities.mjs', bytes: Buffer.byteLength(jsOutput, 'utf8'), sha256: sha256(jsOutput) },
          css: { path: 'dist/capabilities.css', bytes: Buffer.byteLength(cssOutput, 'utf8'), sha256: sha256(cssOutput) },
        },
      },
      null,
      2,
    ) + '\n'

    const dtsOutput = [
      `export declare const THEME_ID: ${JSON.stringify(config.themeId)};`,
      `export declare const RESOLVED_CAPABILITY_IDS: readonly string[];`,
      `export declare const CAPABILITY_CONFLICTS: readonly Array<{ pair: [string, string]; kind: string; condition: string; note: string }>;`,
      `export declare const THEME_CAPABILITY_PRESETS: ${JSON.stringify(presetObject, null, 2)};`,
      `export declare const THEME_CAPABILITY_BINDINGS: Record<string, { id: string; version: string; designSource: 'reconstructed' | 'adapted' | 'derived'; implementationSource: 'shared'; carriers: string[]; params: Record<string, unknown>; notes: string }>;`,
      ...closure.flatMap(cap => {
        const spec = EXPORT_MAP[cap.id]
        const lines = []
        if (spec?.bindHelper && resolvedConfigs[cap.id]) {
          lines.push(`export declare function ${spec.bindHelper.name}(element: HTMLElement, overrides?: Record<string, unknown>): () => void;`)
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

    if (write) {
      mkdirSync(distDir, { recursive: true })
      for (const [filePath, content] of outputs) writeFileSync(filePath, content)
    } else {
      for (const [filePath, content] of outputs) {
        if (!existsSync(filePath) || readFileSync(filePath, 'utf8') !== content) {
          throw new Error(
            `${filePath} is out of sync with shared-capabilities/registry.json or capabilities.config.json. Run node scripts/build-theme-capabilities.mjs.`,
          )
        }
      }
    }

    results.push({
      dir,
      themeId: config.themeId,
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
    console.log(`Shared capability bundles are current (${results.length} themes)`)
  } else {
    console.log('Theme capability bundles written:')
    console.log(JSON.stringify(results, null, 2))
  }
}
