import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const readJson = rel => JSON.parse(readFileSync(join(root, rel), 'utf8'))

const LEGACY_CATEGORIES = new Set([
  'style-materials',
  'extended',
  'examples',
  'patterns',
  'surfaces',
  'elements',
  'effects',
  'utilities',
])

const taxonomy = readJson('packages/core/taxonomy/ui-theme-taxonomy.json')
const categoryMap = new Map(taxonomy.categories.map(cat => [cat.id, cat]))

function subcategoryLookup(categoryId) {
  const cat = categoryMap.get(categoryId)
  return new Map((cat?.subcategories ?? []).map(sub => [sub.id, sub]))
}

test('Authoritative taxonomy contains exact 6 top-level categories and all 63 initial subcategories matching ui-theme-classification', () => {
  const ajv = new Ajv2020({ allErrors: true })
  const validate = ajv.compile(readJson('packages/core/schemas/taxonomy.schema.json'))
  assert.ok(validate(taxonomy), ajv.errorsText(validate.errors))

  assert.deepEqual(
    taxonomy.categories.map(c => c.id),
    ['foundations', 'materials', 'interaction-motion', 'components', 'layouts-blocks', 'page-templates'],
  )

  const expectedCounts = {
    foundations: 12,
    materials: 8,
    'interaction-motion': 12,
    components: 14,
    'layouts-blocks': 8,
    'page-templates': 9,
  }

  let initialTotal = 0
  for (const cat of taxonomy.categories) {
    const initialSubs = cat.subcategories.filter(s => s.origin === 'initial')
    assert.equal(initialSubs.length, expectedCounts[cat.id], `${cat.id} initial subcategory count mismatch`)
    assert.equal(new Set(cat.subcategories.map(s => s.id)).size, cat.subcategories.length, `${cat.id} duplicate subcategory IDs`)
    initialTotal += initialSubs.length
  }
  assert.equal(initialTotal, 63)

  // Verify verbatim Chinese subcategory names for interaction-motion (12) and components (14)
  assert.deepEqual(
    categoryMap.get('interaction-motion').subcategories.map(s => s.name.zh),
    ['交互行为', '交互模式', '基础动效', '微交互动效', '物理动效', '转场动效', '滚动动效', '文字动效', '光影特效', '材质特效', '粒子特效', '空间与图形特效'],
  )
  assert.deepEqual(
    categoryMap.get('components').subcategories.map(s => s.name.zh),
    ['基础', '布局', '输入', '选择', '表单', '导航', '数据展示', '数据可视化', '反馈', '浮层', '媒体', '编辑', '系统功能', '业务'],
  )
})

test('Every theme manifest strictly conforms to the 6-category 63-subcategory taxonomy with unique primary ownership and zero legacy residue', () => {
  const ajv = new Ajv2020({ allErrors: true })
  const validateManifest = ajv.compile(readJson('packages/core/schemas/theme-manifest.schema.json'))
  const registry = readJson('packages/shared-capabilities/registry.json')
  const registeredCapIds = new Set(registry.capabilities.map(c => c.id))

  const themeDirs = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
    .map(entry => entry.name)
    .sort()

  assert.ok(themeDirs.length >= 2, 'Expected at least flat-glass and liquid-glass themes')

  for (const dir of themeDirs) {
    const relPath = `packages/${dir}/theme-manifest.json`
    assert.ok(existsSync(join(root, relPath)), `Missing manifest for ${dir}`)
    const manifest = readJson(relPath)
    assert.ok(validateManifest(manifest), `${relPath}: ${ajv.errorsText(validateManifest.errors)}`)

    const seenAssetIds = new Set()
    const seenAnchors = new Set()
    for (const asset of manifest.assets) {
      assert.ok(!seenAssetIds.has(asset.id), `${relPath}: duplicate asset ID ${asset.id}`)
      seenAssetIds.add(asset.id)
      assert.ok(!seenAnchors.has(asset.anchorId), `${relPath}: duplicate anchorId ${asset.anchorId}`)
      seenAnchors.add(asset.anchorId)

      assert.ok(!LEGACY_CATEGORIES.has(asset.category), `${relPath}: legacy category ${asset.category}`)
      assert.ok(categoryMap.has(asset.category), `${relPath}: unknown category ${asset.category}`)

      const subMap = subcategoryLookup(asset.category)
      const subDef = subMap.get(asset.subcategoryId)
      assert.ok(subDef, `${relPath}: unregistered subcategory "${asset.subcategoryId}" under "${asset.category}" for ${asset.id}`)
      assert.equal(asset.subcategory.zh, subDef.name.zh, `${relPath}: subcategory zh label mismatch for ${asset.id}`)

      // Capabilities must live under interaction-motion/materials, not masquerade as components
      if (asset.category === 'components') {
        assert.equal(asset.capabilityId, undefined, `${relPath}: component ${asset.id} must reference capabilities via references.interactionMotion, not claim capabilityId directly`)
      }
      if (asset.capabilityId) {
        assert.ok(registeredCapIds.has(asset.capabilityId), `${relPath}: unknown capabilityId ${asset.capabilityId}`)
      }
    }

    // Validate all relationship endpoints exist
    for (const rel of manifest.relationships ?? []) {
      assert.ok(seenAssetIds.has(rel.fromAssetId), `${relPath}: dangling relationship fromAssetId ${rel.fromAssetId}`)
      assert.ok(seenAssetIds.has(rel.toAssetId), `${relPath}: dangling relationship toAssetId ${rel.toAssetId}`)
    }
  }
})

test('Showcase component catalog uses only official components subcategories with zero legacy categories', () => {
  const catalog = readJson('apps/showcase/src/data/flatGlassShowcase.json')
  const compSubs = subcategoryLookup('components')
  for (const entry of catalog) {
    assert.ok(!LEGACY_CATEGORIES.has(entry.category), `${entry.id}: legacy category "${entry.category}"`)
    assert.ok(compSubs.has(entry.category), `${entry.id}: "${entry.category}" is not a registered components subcategory`)
  }
})

test('Taxonomy validation rejects illegal categories, unregistered subcategories and legacy category residue', () => {
  assert.ok(!categoryMap.has('style-materials'))
  assert.ok(!subcategoryLookup('components').has('utilities'))
  assert.ok(!subcategoryLookup('interaction-motion').has('effects'))
})

test('Shared capability registry aligns strictly with authoritative taxonomy subcategories', () => {
  const registry = readJson('packages/shared-capabilities/registry.json')
  for (const cap of registry.capabilities) {
    assert.ok(categoryMap.has(cap.category), `${cap.id}: unknown category ${cap.category}`)
    const subDef = subcategoryLookup(cap.category).get(cap.subcategoryId)
    assert.ok(subDef, `${cap.id}: unregistered subcategoryId ${cap.subcategoryId}`)
    assert.equal(cap.subcategory.zh, subDef.name.zh, `${cap.id}: subcategory zh mismatch`)
  }
})
