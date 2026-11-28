import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const release = fileURLToPath(new URL('../scripts/build-validator-release.mjs', import.meta.url))

test('offline packed Core and Flat Glass resolve all exports and execute both validator versions without Vue or Element Plus', t => {
  const directory = mkdtempSync(join(tmpdir(), 'veyrui-d13-package-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  for (const name of ['core', 'theme-flat-glass', 'theme-liquid-glass']) {
    execFileSync('pnpm', ['--dir', join(root, 'packages', name), 'pack', '--pack-destination', directory])
  }
  writeFileSync(join(directory, 'package.json'), '{"private":true,"type":"module"}\n')
  execFileSync('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund',
    '--cache', join(directory, 'npm-cache'),
    './veyra-ui-core-0.3.0.tgz',
    './veyra-ui-theme-flat-glass-0.3.0.tgz',
    './veyra-ui-theme-liquid-glass-0.1.0.tgz'], { cwd: directory })
  const installed = join(directory, 'node_modules/@veyra-ui/theme-flat-glass/')
  const exported = JSON.parse(readFileSync(join(installed, 'package.json')))
  assert.deepEqual(exported.peerDependenciesMeta, { 'element-plus': { optional: true } })
  assert.deepEqual(Object.keys(exported.dependencies), ['@veyra-ui/core'])
  assert.equal(exported.dependencies['@veyra-ui/core'], '0.3.0')
  const liquidExported = JSON.parse(readFileSync(join(directory, 'node_modules/@veyra-ui/theme-liquid-glass/package.json')))
  assert.deepEqual(Object.keys(liquidExported.dependencies), ['@veyra-ui/core'])
  writeFileSync(join(directory, 'consume.mjs'), `
    import assert from 'node:assert/strict'
    import { readFileSync, existsSync } from 'node:fs'
    import { createHash } from 'node:crypto'
    import { createRequire } from 'node:module'
    import { validateComposition, getCompositionRules, validatorVersion } from '@veyra-ui/theme-flat-glass/validator'
    import * as flatCaps from '@veyra-ui/theme-flat-glass/capabilities'
    import * as liquidCaps from '@veyra-ui/theme-liquid-glass/capabilities'
    const require = createRequire(import.meta.url)
    const scope = '@veyra-ui/theme-flat-glass/'
    const metadata = require(scope + 'metadata')
    const release = require(scope + 'validator/release')
    for (const exported of metadata.theme.exports) assert.ok(existsSync(require.resolve(exported)), exported)
    for (const name of ['tokens', 'css', 'taxonomy', 'schema', 'schema/taxonomy', 'schema/theme-manifest', 'schema/theme-extension']) assert.ok(existsSync(require.resolve('@veyra-ui/core/' + name)))
    for (const name of ['vue', 'element-plus', 'ajv', '@veyra-ui/shared-capabilities']) assert.throws(() => require.resolve(name), { code: 'MODULE_NOT_FOUND' })
    assert.equal(flatCaps.THEME_ID, 'flat-glass')
    assert.equal(liquidCaps.THEME_ID, 'liquid-glass')
    assert.equal(flatCaps.THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic'].maxOffset, 4)
    assert.equal(flatCaps.THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic'].range, 16)
    assert.equal(liquidCaps.THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic'].maxOffset, 14)
    assert.equal(liquidCaps.THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic'].range, 36)
    assert.equal(flatCaps.attachThemeSpring, undefined)
    assert.equal(liquidCaps.attachThemeSpring, undefined)
    assert.equal(liquidCaps.applyThemeScanLight, undefined)
    assert.equal(typeof flatCaps.applyThemeScanLight, 'function')
    assert.ok(existsSync(require.resolve('@veyra-ui/theme-flat-glass/capabilities/css')))
    assert.ok(existsSync(require.resolve('@veyra-ui/theme-liquid-glass/capabilities/css')))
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
