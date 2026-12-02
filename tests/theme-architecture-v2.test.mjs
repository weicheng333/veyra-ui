import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import {
  detectCapabilityConflicts,
  matchCapabilityCandidates,
  resolveCapabilityClosure,
  resolveCapabilityParams,
} from '../packages/effects/src/registry-utils.mjs'
import { validateCapabilityComposition } from '../packages/effects/src/composition-check.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const readJson = rel => JSON.parse(readFileSync(join(root, rel), 'utf8'))

test('Shared capability registry, theme manifests, and extension plan conform to JSON schemas', () => {
  const ajv = new Ajv2020({ allErrors: true })

  const capValidate = ajv.compile(readJson('packages/effects/schemas/capability-registry.schema.json'))
  const registry = readJson('packages/effects/registry.json')
  assert.ok(capValidate(registry), ajv.errorsText(capValidate.errors))

  const manifestValidate = ajv.compile(readJson('packages/core/schemas/theme-manifest.schema.json'))
  for (const rel of [
    'packages/theme-flat-glass/theme-manifest.json',
    'packages/theme-soft-relief/theme-manifest.json',
  ]) {
    const manifest = readJson(rel)
    assert.ok(manifestValidate(manifest), rel + ': ' + ajv.errorsText(manifestValidate.errors))
    const ids = manifest.assets.map(asset => asset.id)
    assert.equal(new Set(ids).size, ids.length, rel + ' has duplicate asset IDs')
  }

  const extValidate = ajv.compile(readJson('packages/core/schemas/theme-extension.schema.json'))
  for (const rel of [
    'packages/theme-flat-glass/theme-extension-plan.json',
  ]) {
    const extPlan = readJson(rel)
    assert.ok(extValidate(extPlan), rel + ': ' + ajv.errorsText(extValidate.errors))
  }
})

test('Shared capability dependency closure, parameter bounds, and conflict checks work accurately', () => {
  const registry = readJson('packages/effects/registry.json')

  // Transitive dependency: magnetic requires pointer-track
  const closure = resolveCapabilityClosure(registry, ['interaction-motion.physics.magnetic'])
  assert.deepEqual(closure.map(c => c.id), [
    'interaction-motion.behavior.pointer-track',
    'interaction-motion.physics.magnetic',
  ])

  const magnetic = registry.capabilities.find(c => c.id === 'interaction-motion.physics.magnetic')
  const ok = resolveCapabilityParams(magnetic, { maxOffset: 4, strength: 0.16 })
  assert.deepEqual(ok.errors, [])
  assert.equal(ok.params.maxOffset, 4)

  const bad = resolveCapabilityParams(magnetic, { maxOffset: 99, unknownParam: true })
  assert.equal(bad.errors.length, 2)

  // Conflicts: scan-light + laser-glow on the same element collide on ::after
  const conflicts = detectCapabilityConflicts(registry, [
    'interaction-motion.lighting.scan-light',
    'interaction-motion.lighting.laser-glow',
  ])
  assert.equal(conflicts.length, 1)
  assert.equal(conflicts[0].kind, 'pseudo-element')
})

test('Multi-theme capability adapters share @veyra-ui/effects without inlining engines while isolating theme presets', async () => {
  const flatBundle = await import('../packages/theme-flat-glass/dist/capabilities.mjs')
  const softReliefBundle = await import('../packages/theme-soft-relief/dist/capabilities.mjs')

  assert.equal(flatBundle.THEME_ID, 'flat-glass')
  assert.equal(softReliefBundle.THEME_ID, 'soft-relief')
  assert.equal(flatBundle.EFFECTS_PACKAGE, '@veyra-ui/effects')
  assert.equal(softReliefBundle.EFFECTS_PACKAGE, '@veyra-ui/effects')

  // Full theme-adapted card-grid preset maps: 21 for Soft Relief, 20 for Flat Glass (liquid-refraction excluded)
  assert.equal(Object.keys(softReliefBundle.THEME_ALL_PRESETS).length, 21)
  assert.equal(Object.keys(flatBundle.THEME_ALL_PRESETS).length, 20)
  assert.equal(flatBundle.THEME_ALL_PRESETS['interaction-motion.material.liquid-refraction'], undefined)

  // Independent presets for the same capability across themes
  const flatMag = flatBundle.THEME_ALL_PRESETS['interaction-motion.physics.magnetic']
  const srMag = softReliefBundle.THEME_ALL_PRESETS['interaction-motion.physics.magnetic']
  assert.equal(flatMag.maxOffset, 4)
  assert.equal(srMag.maxOffset, 7)

  // Zero-inlining & on-demand subpath import verification for soft-relief
  const srJs = readFileSync(join(root, 'packages/theme-soft-relief/dist/capabilities.mjs'), 'utf8')
  const srCss = readFileSync(join(root, 'packages/theme-soft-relief/dist/capabilities.css'), 'utf8')
  assert.equal(typeof softReliefBundle.attachThemeSpring, 'function')
  assert.equal(typeof softReliefBundle.attachThemeLumenRim, 'function')
  assert.equal(softReliefBundle.applyThemeScanLight, undefined)
  assert.ok(srJs.includes("from \"@veyra-ui/effects/spring\""))
  assert.ok(srJs.includes("from \"@veyra-ui/effects/lumen-rim\""))
  assert.ok(!srJs.includes('@veyra-ui/shared-capabilities'))
  assert.ok(!srJs.includes('function stepHarmonicSpring('), 'theme adapter must not inline engine source')
  assert.ok(srCss.includes("@import '@veyra-ui/effects/lumen-rim.css';"))
  assert.ok(srCss.includes("@import '@veyra-ui/effects/press-ripple.css';"))
  assert.ok(!srCss.includes('@keyframes'), 'theme CSS adapter must not inline effect keyframes')

  // Zero-inlining & on-demand subpath import verification for flat-glass
  const flatJs = readFileSync(join(root, 'packages/theme-flat-glass/dist/capabilities.mjs'), 'utf8')
  const flatCss = readFileSync(join(root, 'packages/theme-flat-glass/dist/capabilities.css'), 'utf8')
  assert.ok(flatJs.includes("from \"@veyra-ui/effects/magnetic\""))
  assert.ok(flatJs.includes("from \"@veyra-ui/effects/goo-indicator\""))
  assert.ok(!flatJs.includes('@veyra-ui/shared-capabilities'))
  assert.ok(!flatJs.includes('function attachMagnetic('), 'theme adapter must not inline engine source')
  assert.ok(!flatJs.includes('stepHarmonicSpring'))
  assert.ok(flatCss.includes("@import '@veyra-ui/effects/goo-indicator.css';"))
  assert.ok(flatCss.includes("@import '@veyra-ui/effects/scan-light.css';"))
  assert.ok(!flatCss.includes('lumen-rim.css'))
  assert.ok(!flatCss.includes('@keyframes'), 'theme CSS adapter must not inline effect keyframes')
  assert.equal(flatBundle.attachThemeSpring, undefined)
  assert.equal(flatBundle.attachThemeLumenRim, undefined)
  assert.equal(typeof flatBundle.attachThemeGooIndicator, 'function')
  assert.equal(typeof flatBundle.attachThemeMagnetic, 'function')
  assert.equal(typeof flatBundle.attachThemePointerGlow, 'function')
  assert.equal(typeof flatBundle.applyThemeScanLight, 'function')
  assert.equal(typeof flatBundle.applyThemeLaserGlow, 'function')

  // Verify harmonic spring engine math directly from @veyra-ui/effects
  const { computeDampingRatio, stepHarmonicSpring } = await import('../packages/effects/src/spring.mjs')
  assert.ok(computeDampingRatio({ mass: 1, stiffness: 260, damping: 24 }) < 1, 'default spring is underdamped')
  assert.ok(computeDampingRatio({ mass: 1, stiffness: 200, damping: 32 }) > 1, 'high damping is overdamped')
  const step1 = stepHarmonicSpring({ position: 0, velocity: 0 }, 32, 1 / 60, { mass: 1, stiffness: 260, damping: 24 })
  assert.ok(step1.position > 0 && step1.velocity > 0, 'spring accelerates toward target')
})

test('Composition validator catches same-node ::after, nested magnetic, nested glass, and popper clipping while passing clean derived panels', () => {
  const registry = readJson('packages/effects/registry.json')

  // Clean derived SpecularDevicePanel + new original TelemetryGauge, CommandBar, RefractiveKpiCard, FloatingDock
  const clean = validateCapabilityComposition(registry, [
    { id: 'device-card', material: 'glass', capabilities: ['interaction-motion.lighting.pointer-glow'] },
    { id: 'controls-box', parentId: 'device-card', material: 'solid', capabilities: [] },
    { id: 'sync-btn', parentId: 'controls-box', material: 'glass', capabilities: ['interaction-motion.physics.magnetic'] },
    { id: 'telemetry-gauge', material: 'glass', capabilities: ['interaction-motion.lighting.pointer-glow'] },
    { id: 'command-bar', material: 'glass', capabilities: [] },
    { id: 'command-list', parentId: 'command-bar', material: 'solid', capabilities: [] },
    { id: 'command-run', parentId: 'command-list', material: 'glass', capabilities: ['interaction-motion.physics.magnetic'] },
    { id: 'lg-kpi-card', material: 'glass', capabilities: ['interaction-motion.lighting.lumen-rim'] },
    { id: 'lg-dock', material: 'glass', capabilities: ['interaction-motion.micro.goo-indicator'] },
  ])
  assert.equal(clean.valid, true)
  assert.equal(clean.diagnostics.filter(d => d.severity === 'error').length, 0)

  // Invalid composition: same-node scan+laser, nested magnetic inside magnetic, glass inside glass, inline popper clipping
  const broken = validateCapabilityComposition(registry, [
    {
      id: 'bad-card',
      material: 'glass',
      hostsInlinePopper: true,
      capabilities: [
        'interaction-motion.physics.magnetic',
        'interaction-motion.lighting.scan-light',
        'interaction-motion.lighting.laser-glow',
        'interaction-motion.lighting.pointer-glow',
      ],
    },
    {
      id: 'bad-child',
      parentId: 'bad-card',
      material: 'glass',
      capabilities: ['interaction-motion.physics.magnetic'],
    },
  ])
  assert.equal(broken.valid, false)
  const ruleIds = new Set(broken.diagnostics.map(d => d.ruleId))
  assert.ok(ruleIds.has('comp-same-node-capability-conflict'))
  assert.ok(ruleIds.has('comp-nested-magnetic'))
  assert.ok(ruleIds.has('comp-nested-glass'))
  assert.ok(ruleIds.has('comp-pointer-glow-popper-clipping'))
})

test('Capability candidate matching matches by behavior, triggers and motion model rather than name', () => {
  const registry = readJson('packages/effects/registry.json')

  // Name-agnostic matching: different name ("OrbitalPull"), same physics triggers/model/params
  const matches = matchCapabilityCandidates(registry, {
    category: 'interaction-motion',
    subcategory: '物理动效',
    triggers: ['pointer', 'hover'],
    motionModel: 'spring',
    parameterKeys: ['strength', 'maxOffset', 'stiffness', 'damping'],
  })
  assert.equal(matches[0]?.capabilityId, 'interaction-motion.physics.magnetic')
  assert.equal(matches[0]?.recommendation, 'reuse-with-config')

  // Same name ("Magnetic Pull") but totally different trigger/model should NEVER match magnetic
  const falsePositive = matchCapabilityCandidates(registry, {
    category: 'interaction-motion',
    subcategory: '滚动动效',
    triggers: ['scroll'],
    motionModel: 'tween',
    parameterKeys: ['scrollStart', 'scrollEnd'],
  })
  assert.ok(!falsePositive.some(m => m.capabilityId === 'interaction-motion.physics.magnetic'))
  assert.equal(falsePositive[0]?.capabilityId, 'interaction-motion.scroll.scroll-reveal')

  // Lumen Rim vs Cursor Spotlight distinguish by motion model & parameter contract even though both share pointer triggers
  const rimMatches = matchCapabilityCandidates(registry, {
    category: 'interaction-motion',
    subcategory: '光影特效',
    triggers: ['pointer', 'hover', 'focus'],
    motionModel: 'spring',
    parameterKeys: ['glowColor', 'span', 'haloScale', 'wash', 'restGlow', 'stiffness'],
  })
  assert.equal(rimMatches[0]?.capabilityId, 'interaction-motion.lighting.lumen-rim')
})

test('Motion Studio enforces semantic parameter groups and streamlined 2-module architecture without legacy lab-bundles or ThemeIntegrationMatrix', () => {
  const registry = readJson('packages/effects/registry.json')
  const validGroups = new Set(['trigger', 'motion', 'visual', 'timing', 'spatial', 'advanced'])
  for (const cap of registry.capabilities) {
    for (const [key, def] of Object.entries(cap.parameterContract)) {
      assert.ok(validGroups.has(def.group), `${cap.id}.${key}: missing or invalid semantic group "${def.group}"`)
      assert.equal(typeof def.order, 'number', `${cap.id}.${key}: missing numeric order`)
    }
  }

  const studioView = readFileSync(join(root, 'apps/showcase/src/views/SharedInteractionMotionView.vue'), 'utf8')
  assert.ok(!studioView.includes('lab-bundles'), 'Legacy bottom lab-bundles section must stay removed')
  assert.ok(studioView.includes('EffectsLibrary'), 'Must wire Effects Library module')
  assert.ok(studioView.includes('CapabilityWorkbench'), 'Must wire Motion Studio module')
  assert.ok(!studioView.includes('ThemeIntegrationMatrix'), 'Theme Integration Matrix module must stay removed')
})

test('Theme packages and Showcase specimen components stay strictly decoupled from inline @veyra-ui/effects code', () => {
  const srEngine = readFileSync(join(root, 'packages/theme-soft-relief/src/lumen-engine.mjs'), 'utf8')
  assert.ok(srEngine.includes("from '@veyra-ui/effects/lumen-rim'"), 'theme-soft-relief engine must delegate rim lighting to @veyra-ui/effects/lumen-rim')
  assert.ok(!srEngine.includes('function Follower('), 'theme-soft-relief engine must not duplicate Follower contour rim logic')
  assert.ok(!srEngine.includes('function perimeter('), 'theme-soft-relief engine must reuse createRoundedPerimeter from @veyra-ui/effects/lumen-rim')

  for (const rel of [
    'apps/showcase/src/components/original/FgTelemetryGauge.vue',
    'apps/showcase/src/components/examples/flat-glass/CommandPaletteExample.vue',
    'apps/showcase/src/components/VisaCardShowcase.vue',
    'apps/showcase/src/components/ThemePrimitiveExample.vue',
  ]) {
    const src = readFileSync(join(root, rel), 'utf8')
    assert.ok(!src.includes('@veyra-ui/effects'), `${rel} must remain a pure theme component with zero coupled @veyra-ui/effects imports`)
    assert.ok(!src.includes('packages/theme-'), `${rel} must not contain relative workspace paths`)
  }

  const portalScene = readFileSync(join(root, 'apps/showcase/src/scenes/margin-portal/MarginPortalScene.vue'), 'utf8')
  assert.ok(!portalScene.includes('packages/theme-'), 'MarginPortalScene must use clean package specifiers')
  assert.ok(!portalScene.includes('useSiteTheme'), 'MarginPortalScene theme state must stay decoupled from outer site theme')
})
