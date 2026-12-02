import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { build as esbuild } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const release = fileURLToPath(new URL('../scripts/build-validator-release.mjs', import.meta.url))
const versionOf = name => JSON.parse(readFileSync(join(root, 'packages', name, 'package.json'), 'utf8')).version

test('@veyra-ui/effects installs and runs standalone without any Veyra theme, Vue, or Element Plus and supports tree-shaking', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'veyrui-effects-standalone-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))

  execFileSync('pnpm', ['--dir', join(root, 'packages/effects'), 'pack', '--pack-destination', directory])
  writeFileSync(join(directory, 'package.json'), '{"private":true,"type":"module"}\n')
  execFileSync('npm', [
    'install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund',
    '--cache', join(directory, 'npm-cache'),
    './veyra-ui-effects-' + versionOf('effects') + '.tgz',
  ], { cwd: directory })

  const effectsPkg = JSON.parse(readFileSync(join(directory, 'node_modules/@veyra-ui/effects/package.json'), 'utf8'))
  assert.equal(effectsPkg.name, '@veyra-ui/effects')
  assert.equal(effectsPkg.private, undefined)
  assert.deepEqual(effectsPkg.sideEffects, ['**/*.css'])
  assert.equal(effectsPkg.dependencies, undefined)

  // Standalone Node consumption without any theme or UI framework
  writeFileSync(join(directory, 'standalone.mjs'), `
    import assert from 'node:assert/strict'
    import { existsSync } from 'node:fs'
    import { createRequire } from 'node:module'
    import * as rootEffects from '@veyra-ui/effects'
    import { computeMagneticTarget, attachMagnetic } from '@veyra-ui/effects/magnetic'
    import { computeDampingRatio, stepHarmonicSpring } from '@veyra-ui/effects/spring'
    import { attachGooIndicator, mountGooIndicator } from '@veyra-ui/effects/goo-indicator'
    import { resolveCapabilityClosure } from '@veyra-ui/effects/utils'
    import { validateCapabilityComposition } from '@veyra-ui/effects/composition-check'

    const require = createRequire(import.meta.url)
    for (const forbidden of ['@veyra-ui/core', '@veyra-ui/theme-flat-glass', 'vue', 'element-plus']) {
      assert.throws(() => require.resolve(forbidden), { code: 'MODULE_NOT_FOUND' })
    }
    assert.equal(rootEffects.attachMagnetic, attachMagnetic)
    assert.equal(rootEffects.attachGooIndicator, attachGooIndicator)
    assert.equal(typeof mountGooIndicator, 'function')
    assert.ok(computeMagneticTarget(1, 0, { maxOffset: 10, strength: 0.5 }).x > 0)
    assert.ok(computeDampingRatio({ mass: 1, stiffness: 260, damping: 24 }) < 1)
    assert.ok(stepHarmonicSpring({ position: 0, velocity: 0 }, 24, 1 / 60).position > 0)
    const registry = require('@veyra-ui/effects/registry')
    assert.ok(registry.capabilities.length >= 19)
    assert.deepEqual(
      resolveCapabilityClosure(registry, ['interaction-motion.physics.magnetic']).map(c => c.id),
      ['interaction-motion.behavior.pointer-track', 'interaction-motion.physics.magnetic'],
    )
    assert.equal(validateCapabilityComposition(registry, [{ id: 'card', material: 'glass', capabilities: [] }]).valid, true)
    for (const cssSubpath of ['css', 'magnetic.css', 'goo-indicator.css', 'scan-light.css']) {
      assert.ok(existsSync(require.resolve('@veyra-ui/effects/' + cssSubpath)), cssSubpath)
    }
  `)
  execFileSync(process.execPath, ['standalone.mjs'], { cwd: directory })

  // Verify real bundler tree-shaking when importing only one effect from @veyra-ui/effects
  const bundled = await esbuild({
    stdin: {
      contents: `import { computeMagneticTarget } from '@veyra-ui/effects'\nconsole.log(computeMagneticTarget(1, 0))\n`,
      resolveDir: directory,
      loader: 'js',
    },
    bundle: true,
    treeShaking: true,
    format: 'esm',
    platform: 'browser',
    minify: true,
    write: false,
  })
  const out = bundled.outputFiles[0].text
  assert.ok(!out.includes('attachParticleBurst') && !out.includes('veyra-particle'), 'unused particle-burst must be tree-shaken')
  assert.ok(!out.includes('attachTilt3D') && !out.includes('veyra-tilt'), 'unused tilt-3d must be tree-shaken')
  assert.ok(!out.includes('mountGooIndicator') && !out.includes('veyra-goo'), 'unused goo-indicator must be tree-shaken')
  assert.ok(Buffer.byteLength(out, 'utf8') < 2500, `Expected tree-shaken magnetic bundle < 2.5KB, got ${Buffer.byteLength(out, 'utf8')}B`)
})

test('offline packed Core, Effects, and multiple themes share a single @veyra-ui/effects without duplicating engines', t => {
  const directory = mkdtempSync(join(tmpdir(), 'veyrui-d13-package-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  for (const name of ['core', 'effects', 'theme-flat-glass', 'theme-soft-relief']) {
    execFileSync('pnpm', ['--dir', join(root, 'packages', name), 'pack', '--pack-destination', directory])
  }
  writeFileSync(join(directory, 'package.json'), '{"private":true,"type":"module"}\n')
  // Themes now ship element-plus and @element-plus/icons-vue as real dependencies, so the
  // pack/install round trip needs a registry fallback instead of a cold-cache --offline install.
  execFileSync('npm', ['install', '--prefer-offline', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund',
    '--cache', join(directory, 'npm-cache'),
    './veyra-ui-core-' + versionOf('core') + '.tgz',
    './veyra-ui-effects-' + versionOf('effects') + '.tgz',
    './veyra-ui-theme-flat-glass-' + versionOf('theme-flat-glass') + '.tgz',
    './veyra-ui-theme-soft-relief-' + versionOf('theme-soft-relief') + '.tgz'], { cwd: directory })

  const installed = join(directory, 'node_modules/@veyra-ui/theme-flat-glass/')
  const exported = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'))
  assert.equal(exported.peerDependenciesMeta, undefined)
  assert.deepEqual(exported.peerDependencies, { vue: '^3.5.13' })
  assert.deepEqual(Object.keys(exported.dependencies).sort(), ['@element-plus/icons-vue', '@veyra-ui/core', '@veyra-ui/effects', 'element-plus'])
  assert.equal(exported.dependencies['@veyra-ui/core'], versionOf('core'))
  assert.equal(exported.dependencies['@veyra-ui/effects'], '^' + versionOf('effects'))
  assert.equal(exported.dependencies['element-plus'], '2.14.7')

  const srExported = JSON.parse(readFileSync(join(directory, 'node_modules/@veyra-ui/theme-soft-relief/package.json'), 'utf8'))
  assert.equal(srExported.peerDependenciesMeta, undefined)
  assert.deepEqual(srExported.peerDependencies, { vue: '^3.5.13' })
  assert.deepEqual(Object.keys(srExported.dependencies).sort(), ['@element-plus/icons-vue', '@veyra-ui/core', '@veyra-ui/effects', 'element-plus'])
  assert.equal(srExported.dependencies['@veyra-ui/effects'], '^' + versionOf('effects'))
  assert.equal(srExported.dependencies['element-plus'], '2.14.7')

  // Only one shared copy of @veyra-ui/effects installed (no nested duplicates inside themes)
  assert.ok(existsSync(join(directory, 'node_modules/@veyra-ui/effects/package.json')))
  assert.ok(!existsSync(join(installed, 'node_modules/@veyra-ui/effects')))
  assert.ok(!existsSync(join(directory, 'node_modules/@veyra-ui/theme-soft-relief/node_modules/@veyra-ui/effects')))

  writeFileSync(join(directory, 'consume.mjs'), `
    import assert from 'node:assert/strict'
    import { readFileSync, existsSync } from 'node:fs'
    import { createHash } from 'node:crypto'
    import { createRequire } from 'node:module'
    import { attachMagnetic } from '@veyra-ui/effects/magnetic'
    import { validateComposition, getCompositionRules, validatorVersion } from '@veyra-ui/theme-flat-glass/validator'
    import * as flatCaps from '@veyra-ui/theme-flat-glass/capabilities'
    import * as srCaps from '@veyra-ui/theme-soft-relief/capabilities'
    const require = createRequire(import.meta.url)
    const scope = '@veyra-ui/theme-flat-glass/'
    const metadata = require(scope + 'metadata')
    const release = require(scope + 'validator/release')
    for (const exported of metadata.theme.exports) {
      if (exported === '@veyra-ui/theme-flat-glass') {
        assert.ok(existsSync(new URL('node_modules/@veyra-ui/theme-flat-glass/dist/components/index.js', import.meta.url)))
        continue
      }
      assert.ok(existsSync(require.resolve(exported)), exported)
    }
    for (const name of ['tokens', 'css', 'taxonomy', 'schema', 'schema/taxonomy', 'schema/theme-manifest', 'schema/theme-extension', 'vue', 'element-plus']) assert.ok(existsSync(require.resolve('@veyra-ui/core/' + name)))
    for (const name of ['vue', 'ajv', '@veyra-ui/shared-capabilities']) assert.throws(() => require.resolve(name), { code: 'MODULE_NOT_FOUND' })
    assert.ok(existsSync(require.resolve('element-plus')))
    assert.equal(flatCaps.THEME_ID, 'flat-glass')
    assert.equal(srCaps.THEME_ID, 'soft-relief')
    assert.equal(flatCaps.attachMagnetic, attachMagnetic)
    assert.equal(flatCaps.THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic'].maxOffset, 4)
    assert.equal(Object.keys(srCaps.THEME_ALL_PRESETS).length, 21)
    assert.equal(Object.keys(flatCaps.THEME_ALL_PRESETS).length, 20)
    assert.equal(flatCaps.attachThemeSpring, undefined)
    assert.equal(typeof srCaps.attachThemeSpring, 'function')
    assert.equal(typeof srCaps.attachThemeLumenRim, 'function')
    assert.equal(typeof flatCaps.applyThemeScanLight, 'function')
    assert.equal(typeof flatCaps.attachThemeGooIndicator, 'function')
    assert.ok(existsSync(require.resolve('@veyra-ui/theme-flat-glass/capabilities/css')))
    assert.ok(existsSync(require.resolve('@veyra-ui/theme-soft-relief/capabilities/css')))
    for (const version of ['proposal-1', 'proposal-2']) assert.deepEqual(getCompositionRules(metadata.theme.themeVersion, version), require(scope + 'rules/' + version))
    assert.equal(metadata.theme.ruleVersion, release.activeRuleVersion)
    assert.equal(validatorVersion, release.validatorVersion)
    const bytes = readFileSync(new URL('node_modules/@veyra-ui/theme-flat-glass/dist/composition-validator.mjs', import.meta.url))
    assert.equal(createHash('sha256').update(bytes).digest('hex'), release.artifactSha256)
    const themeVersion = metadata.theme.themeVersion
    const base = { role:'object', material:'glass', themeVersion, adapter:'native-css', mountContext:'inline', state:'default' }
    const nodes = [{ ...base, id:'parent' }, { ...base, id:'child', parentId:'parent' }]
    const current = validateComposition({ themeVersion, ruleVersion:'proposal-2', nodes })
    assert.equal(current.validatorVersion, validatorVersion)
    assert.equal(current.diagnostics[0].severity, 'warning')
    assert.equal(validateComposition({ themeVersion, ruleVersion:'proposal-1', nodes }).diagnostics[0].severity, 'needsReview')
    assert.throws(() => validateComposition({ themeVersion, ruleVersion:'missing', nodes }), { code: 'unsupported_version' })
  `)
  execFileSync(process.execPath, ['consume.mjs'], { cwd: directory })

  execFileSync(process.execPath, [release], { cwd: root })
  assert.deepEqual(readFileSync(join(installed, 'dist/composition-validator.mjs')),
    readFileSync(join(root, 'packages/theme-flat-glass/dist/composition-validator.mjs')))
})
