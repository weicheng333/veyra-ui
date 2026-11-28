import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import {
  detectCapabilityConflicts,
  matchCapabilityCandidates,
  resolveCapabilityClosure,
  resolveCapabilityParams,
} from '../packages/shared-capabilities/src/registry-utils.mjs'
import { validateCapabilityComposition } from '../packages/shared-capabilities/src/composition-check.mjs'
import { inspectClassificationPackage } from '../.agents/skills/veyra-theme-integration/scripts/integrate-classification.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const readJson = rel => JSON.parse(readFileSync(join(root, rel), 'utf8'))

test('Shared capability registry, theme manifests, and extension plan conform to JSON schemas', () => {
  const ajv = new Ajv2020({ allErrors: true })

  const capValidate = ajv.compile(readJson('packages/shared-capabilities/schemas/capability-registry.schema.json'))
  const registry = readJson('packages/shared-capabilities/registry.json')
  assert.ok(capValidate(registry), ajv.errorsText(capValidate.errors))

  const manifestValidate = ajv.compile(readJson('packages/core/schemas/theme-manifest.schema.json'))
  for (const rel of [
    'packages/theme-flat-glass/theme-manifest.json',
    'packages/theme-liquid-glass/theme-manifest.json',
  ]) {
    const manifest = readJson(rel)
    assert.ok(manifestValidate(manifest), rel + ': ' + ajv.errorsText(manifestValidate.errors))
    const ids = manifest.assets.map(asset => asset.id)
    assert.equal(new Set(ids).size, ids.length, rel + ' has duplicate asset IDs')
  }

  const extValidate = ajv.compile(readJson('packages/core/schemas/theme-extension.schema.json'))
  const extPlan = readJson('packages/theme-flat-glass/theme-extension-plan.json')
  assert.ok(extValidate(extPlan), ajv.errorsText(extValidate.errors))
})

test('Shared capability dependency closure, parameter bounds, and conflict checks work accurately', () => {
  const registry = readJson('packages/shared-capabilities/registry.json')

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

test('Multi-theme capability bundles isolate theme presets, inline deps, and tree-shake unused capabilities', async () => {
  const flatBundle = await import('../packages/theme-flat-glass/dist/capabilities.mjs')
  const liquidBundle = await import('../packages/theme-liquid-glass/dist/capabilities.mjs')

  assert.equal(flatBundle.THEME_ID, 'flat-glass')
  assert.equal(liquidBundle.THEME_ID, 'liquid-glass')

  // Independent presets for the exact same magnetic capability
  const flatMag = flatBundle.THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic']
  const liquidMag = liquidBundle.THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic']
  assert.equal(flatMag.maxOffset, 4)
  assert.equal(flatMag.range, 16)
  assert.equal(liquidMag.maxOffset, 14)
  assert.equal(liquidMag.range, 36)

  // Verify physics produces genuinely different outputs from the shared engine
  const flatTarget = flatBundle.computeMagneticTarget(1, 0, flatMag)
  const liquidTarget = liquidBundle.computeMagneticTarget(1, 0, liquidMag)
  assert.ok(liquidTarget.x > flatTarget.x * 2, `Expected liquid travel (${liquidTarget.x}) >> flat travel (${flatTarget.x})`)

  // Tree-shaking verification: liquid-glass must NOT bundle spring, scan-light or laser-glow
  const liquidJs = readFileSync(join(root, 'packages/theme-liquid-glass/dist/capabilities.mjs'), 'utf8')
  const liquidCss = readFileSync(join(root, 'packages/theme-liquid-glass/dist/capabilities.css'), 'utf8')
  assert.equal(liquidBundle.attachThemeSpring, undefined)
  assert.equal(liquidBundle.applyThemeScanLight, undefined)
  assert.equal(liquidBundle.applyThemeLaserGlow, undefined)
  assert.ok(!liquidJs.includes('@veyra-ui/shared-capabilities'))
  assert.ok(!liquidJs.includes('stepHarmonicSpring'))
  assert.ok(!liquidCss.includes('veyra-scan-sweep'))
  assert.ok(!liquidCss.includes('veyra-laser-sweep'))
  assert.ok(liquidCss.includes('[data-veyra-magnetic]'))
  assert.ok(liquidCss.includes('[data-veyra-pointer-glow]'))

  // Flat Glass bundle must include its 5 resolved capabilities, exclude unreferenced spring, and have zero external shared-capabilities imports
  const flatJs = readFileSync(join(root, 'packages/theme-flat-glass/dist/capabilities.mjs'), 'utf8')
  assert.ok(!flatJs.includes('@veyra-ui/shared-capabilities'))
  assert.ok(!flatJs.includes('stepHarmonicSpring'))
  assert.equal(flatBundle.attachThemeSpring, undefined)
  assert.equal(typeof flatBundle.attachThemeMagnetic, 'function')
  assert.equal(typeof flatBundle.attachThemePointerGlow, 'function')
  assert.equal(typeof flatBundle.applyThemeScanLight, 'function')
  assert.equal(typeof flatBundle.applyThemeLaserGlow, 'function')

  // Verify harmonic spring engine math directly from shared-capabilities
  const { computeDampingRatio, stepHarmonicSpring } = await import('../packages/shared-capabilities/src/spring.mjs')
  assert.ok(computeDampingRatio({ mass: 1, stiffness: 260, damping: 24 }) < 1, 'default spring is underdamped')
  assert.ok(computeDampingRatio({ mass: 1, stiffness: 200, damping: 32 }) > 1, 'high damping is overdamped')
  const step1 = stepHarmonicSpring({ position: 0, velocity: 0 }, 32, 1 / 60, { mass: 1, stiffness: 260, damping: 24 })
  assert.ok(step1.position > 0 && step1.velocity > 0, 'spring accelerates toward target')
})

test('Composition validator catches same-node ::after, nested magnetic, nested glass, and popper clipping while passing clean derived panels', () => {
  const registry = readJson('packages/shared-capabilities/registry.json')

  // Clean derived SpecularDevicePanel: outer glass + pointer-glow -> inner solid -> leaf magnetic button
  const clean = validateCapabilityComposition(registry, [
    { id: 'device-card', material: 'glass', capabilities: ['interaction-motion.lighting.pointer-glow'] },
    { id: 'controls-box', parentId: 'device-card', material: 'solid', capabilities: [] },
    { id: 'sync-btn', parentId: 'controls-box', material: 'glass', capabilities: ['interaction-motion.physics.magnetic'] },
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

test('Handoff intake CLI validates ui-theme-classification packages and matches capabilities by behavior rather than name', t => {
  const registry = readJson('packages/shared-capabilities/registry.json')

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

  // Same name ("Magnetic Pull") but totally different trigger/model should NOT auto-reuse
  const falsePositive = matchCapabilityCandidates(registry, {
    category: 'interaction-motion',
    subcategory: '滚动动效',
    triggers: ['scroll'],
    motionModel: 'tween',
    parameterKeys: ['scrollStart', 'scrollEnd'],
  })
  assert.equal(falsePositive.length, 0)

  // End-to-end classification package fixture test
  const fixtureDir = mkdtempSync(join(tmpdir(), 'veyra-classification-intake-'))
  t.after(() => rmSync(fixtureDir, { recursive: true, force: true }))

  writeFileSync(join(fixtureDir, 'theme-profile.json'), JSON.stringify({
    id: 'kinetic-amber',
    name: 'Kinetic Amber',
    primaryStyles: ['Minimal Dark'],
  }))
  writeFileSync(join(fixtureDir, 'source-inventory.json'), JSON.stringify({
    sources: [{ id: 'src-1', location: './source/demo.html', kind: 'code', accessStatus: 'ACCESSIBLE', inspected: true }],
  }))
  writeFileSync(join(fixtureDir, 'manifest.json'), JSON.stringify({
    schemaVersion: '1.0',
    themeIds: ['kinetic-amber'],
    assets: [
      {
        id: 'materials.glass.amber-plate',
        name: 'Amber Plate',
        category: 'materials',
        subcategory: '玻璃',
        purpose: 'Static amber smoked glass plate',
        implementationStatus: 'STANDALONE',
        reusePotential: 'IN_THEME_CANDIDATE',
        implementationRefs: ['./source/demo.html#L10-L40'],
        evidenceType: 'OBSERVED',
      },
      {
        id: 'interaction-motion.physics.orbital-pull',
        name: 'Orbital Pull',
        category: 'interaction-motion',
        subcategory: '物理动效',
        purpose: 'Spring attraction following pointer',
        tags: ['pointer-driven', 'hover-driven', 'spring'],
        implementationStatus: 'EMBEDDED',
        reusePotential: 'CROSS_THEME_CANDIDATE',
        candidateCarriers: ['Button'],
        details: { motionModel: 'spring', params: { strength: 0.2, maxOffset: 6, stiffness: 0.2, damping: 0.8 } },
        evidenceType: 'OBSERVED',
      },
      {
        id: 'components.basic.future-knob',
        name: 'Rotary Knob',
        category: 'components',
        subcategory: '输入',
        purpose: 'Reference-only rotary knob from screenshot',
        implementationStatus: 'REFERENCE_ONLY',
        reusePotential: 'CONTEXT_BOUND',
        evidenceType: 'INFERRED',
      },
    ],
    coverage: [
      { category: 'materials', status: 'PRESENT', rationale: 'Amber plate present.' },
      { category: 'interaction-motion', status: 'PRESENT', rationale: 'Orbital pull present.' },
      { category: 'components', status: 'PARTIAL', rationale: 'Reference only knob.' },
    ],
    unresolved: [],
  }))
  writeFileSync(join(fixtureDir, 'relationships.json'), JSON.stringify({
    relationships: [
      {
        id: 'rel-1',
        fromAssetId: 'interaction-motion.physics.orbital-pull',
        toAssetId: 'materials.glass.amber-plate',
        type: 'APPLIES_TO',
        evidenceType: 'OBSERVED',
        note: 'Orbital pull moves the amber plate on hover.',
      },
    ],
  }))

  const report = inspectClassificationPackage(fixtureDir)
  assert.equal(report.valid, true)
  assert.equal(report.themeId, 'kinetic-amber')
  assert.equal(report.assetCount, 3)
  assert.equal(report.draftCapabilitiesConfig.capabilities.length, 1)
  assert.equal(report.draftCapabilitiesConfig.capabilities[0].id, 'interaction-motion.physics.magnetic')
  assert.ok(report.warnings.some(w => w.includes('REFERENCE_ONLY')), 'Must warn about REFERENCE_ONLY asset')
  assert.equal(report.draftManifest.coverage.find(c => c.category === 'page-templates')?.status, 'NOT_PRESENT')
})
