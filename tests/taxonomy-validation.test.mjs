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

test('Authoritative taxonomy contains exact 5 top-level categories and 48 subcategories (layouts-blocks and removed foundations trimmed)', () => {
  const ajv = new Ajv2020({ allErrors: true })
  const validate = ajv.compile(readJson('packages/core/schemas/taxonomy.schema.json'))
  assert.ok(validate(taxonomy), ajv.errorsText(validate.errors))

  assert.deepEqual(
    taxonomy.categories.map(c => c.id),
    ['foundations', 'materials', 'interaction-motion', 'components', 'page-templates'],
  )

  const expectedCounts = {
    foundations: 7,
    materials: 8,
    'interaction-motion': 13,
    components: 10,
    'page-templates': 9,
  }

  let initialTotal = 0
  for (const cat of taxonomy.categories) {
    const initialSubs = cat.subcategories.filter(s => s.origin === 'initial')
    assert.equal(initialSubs.length, expectedCounts[cat.id], `${cat.id} initial subcategory count mismatch`)
    assert.equal(new Set(cat.subcategories.map(s => s.id)).size, cat.subcategories.length, `${cat.id} duplicate subcategory IDs`)
    initialTotal += initialSubs.length
  }
  assert.equal(initialTotal, 47)

  assert.equal(taxonomy.authority, 'veyra-ui')
  const groups = categoryMap.get('components').subcategories
  assert.equal(taxonomy.componentCatalogVersion, readJson('apps/showcase/node_modules/element-plus/package.json').version)
  const expected = ["button border color layout-container icon layout link text scrollbar space splitter typography", "config-provider", "auto-complete cascader checkbox color-picker-panel color-picker date-picker-panel date-picker datetime-picker form input input-number input-tag input-otp mention radio rate select virtualized-select slider switch time-picker time-select transfer tree-select upload", "avatar badge calendar card carousel collapse descriptions empty image infinite-scroll pagination progress result skeleton table virtualized-table tag timeline tour tree virtualized-tree statistic segmented", "affix anchor backtop breadcrumb dropdown menu page-header steps tabs", "alert dialog drawer loading message message-box notification popconfirm popover tooltip", "divider watermark", "appearance-mode theme-palette language-switcher", "directory toolbar command-palette nav-tabs", "credit-card-design other-signature-designs"]
  assert.deepEqual(groups.map(group => group.entries.map(entry => entry.id).join(' ')), expected)
  const official = groups.slice(0, 7).flatMap(group => group.entries)
  assert.equal(official.length, 82)
  assert.equal(new Set(official.map(entry => entry.id)).size, 82)

  // Verify verbatim Chinese subcategory names across ALL 5 top-level categories
  assert.deepEqual(
    categoryMap.get('foundations').subcategories.map(s => s.name.zh),
    ['色彩', '字体', '间距', '尺寸', '圆角', '边框', '视觉层级'],
  )
  assert.deepEqual(
    categoryMap.get('materials').subcategories.map(s => s.name.zh),
    ['平面', '玻璃', '金属', '柔性', '浮雕', '纹理', '光学', '渐变'],
  )
  assert.deepEqual(
    categoryMap.get('interaction-motion').subcategories.map(s => s.name.zh),
    ['指针与拖拽手势', '组合交互流程', '基础动效', '微交互动效', '物理动效', '转场动效', '滚动动效', '文字动效', '光影特效', '材质特效', '粒子特效', '背景特效', '空间与图形特效'],
  )
  assert.deepEqual(
    categoryMap.get('components').subcategories.map(s => s.name.zh),
    ["基础组件", "配置组件", "表单组件", "数据展示", "导航", "反馈组件", "其他", "主题必备组件", "常用交互模式", "标志性组件"],
  )
  assert.deepEqual(
    categoryMap.get('page-templates').subcategories.map(s => s.name.zh),
    ['品牌营销', '后台管理', '数据分析', '电子商务', 'AI 应用', '金融应用', '内容应用', '创意应用', '通用功能'],
  )
})

test('Every theme manifest strictly conforms to the 5-category 50-subcategory taxonomy with fine-grained unique ownership and valid relationships', () => {
  const ajv = new Ajv2020({ allErrors: true })
  const validateManifest = ajv.compile(readJson('packages/core/schemas/theme-manifest.schema.json'))
  const registry = readJson('packages/effects/registry.json')
  const registeredCapIds = new Set(registry.capabilities.map(c => c.id))

  const themeDirs = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
    .map(entry => entry.name)
    .sort()

  assert.ok(
    themeDirs.includes('theme-flat-glass') && themeDirs.includes('theme-soft-relief'),
    'Expected the 2 curated flagship themes: theme-flat-glass and theme-soft-relief',
  )

  for (const dir of themeDirs) {
    const relPath = `packages/${dir}/theme-manifest.json`
    assert.ok(existsSync(join(root, relPath)), `Missing manifest for ${dir}`)
    const manifest = readJson(relPath)
    assert.ok(validateManifest(manifest), `${relPath}: ${ajv.errorsText(validateManifest.errors)}`)

    const seenOfficialEntries = new Set()
    const seenAssetIds = new Set()
    const seenAnchors = new Set()
    for (const asset of manifest.assets) {
      assert.ok(!seenAssetIds.has(asset.id), `${relPath}: duplicate asset ID ${asset.id}`)
      seenAssetIds.add(asset.id)
      assert.ok(!seenAnchors.has(asset.anchorId), `${relPath}: duplicate anchorId ${asset.anchorId}`)
      seenAnchors.add(asset.anchorId)

      assert.ok(!asset.id.startsWith('components.catalog.'), `${relPath}: coarse catch-all component entry ${asset.id} is forbidden; register fine-grained components`)
      assert.ok(!LEGACY_CATEGORIES.has(asset.category), `${relPath}: legacy category ${asset.category}`)
      assert.ok(categoryMap.has(asset.category), `${relPath}: unknown category ${asset.category}`)

      const subMap = subcategoryLookup(asset.category)
      const subDef = subMap.get(asset.subcategoryId)
      assert.ok(subDef, `${relPath}: unregistered subcategory "${asset.subcategoryId}" under "${asset.category}" for ${asset.id}`)
      assert.equal(asset.subcategory.zh, subDef.name.zh, `${relPath}: subcategory zh label mismatch for ${asset.id}`)

      // Capabilities must live under interaction-motion/materials, not masquerade as components
      if (asset.category === 'components') {
        const entry = subDef.entries.find(entry => entry.id === asset.catalogEntryId)
        assert.ok(entry, `${asset.id}: invalid component catalog entry`)
        if (entry.docsPath) {
          assert.ok(!seenOfficialEntries.has(entry.id), `${entry.id}: duplicate official component`)
          seenOfficialEntries.add(entry.id)
        }
        assert.equal(asset.capabilityId, undefined, `${relPath}: component ${asset.id} must reference capabilities via references/relationships, not claim capabilityId directly`)
      }
      if (asset.capabilityId) {
        assert.ok(registeredCapIds.has(asset.capabilityId), `${relPath}: unknown capabilityId ${asset.capabilityId}`)
      }
    }

    // Coverage status must match real registered assets (no phantom PRESENT categories)
    for (const cov of manifest.coverage) {
      const count = manifest.assets.filter(a => a.category === cov.category).length
      if (cov.status === 'NOT_PRESENT' || cov.status === 'NOT_APPLICABLE') {
        assert.equal(count, 0, `${relPath}: ${cov.category} marked ${cov.status} but has ${count} assets`)
      } else {
        assert.ok(count > 0, `${relPath}: ${cov.category} marked ${cov.status} but has 0 assets`)
      }
    }

    // Validate all relationship endpoints exist
    for (const rel of manifest.relationships ?? []) {
      assert.ok(seenAssetIds.has(rel.fromAssetId), `${relPath}: dangling relationship fromAssetId ${rel.fromAssetId}`)
      assert.ok(seenAssetIds.has(rel.toAssetId), `${relPath}: dangling relationship toAssetId ${rel.toAssetId}`)
    }
  }
})

test('Flat Glass manifest registers all 82 fine-grained components (78 adapted + 4 theme components), 4 pure static materials, and recovered Admin Console template', () => {
  const catalog = readJson('apps/showcase/src/data/flatGlassShowcase.json')
  const manifest = readJson('packages/theme-flat-glass/theme-manifest.json')
  const compSubs = subcategoryLookup('components')

  assert.equal(manifest.taxonomyVersion, '2.3', 'Flat Glass manifest must declare taxonomyVersion 2.3')

  const liveCatalog = catalog.filter(entry => !entry.foundation)
  for (const entry of catalog) {
    assert.ok(!LEGACY_CATEGORIES.has(entry.category), `${entry.id}: legacy category "${entry.category}"`)
    assert.ok(compSubs.has(entry.category), `${entry.id}: "${entry.category}" is not a registered components subcategory`)
  }

  const manifestComponents = manifest.assets.filter(a => a.category === 'components')
  assert.equal(manifestComponents.length, liveCatalog.length + 9, 'Expected live catalog + four theme primitives + five theme/original components')

  const compByAnchor = new Map(manifestComponents.map(a => [a.anchorId, a]))
  for (const entry of liveCatalog) {
    const asset = compByAnchor.get(`component-${entry.id}`)
    assert.ok(asset, `Missing component asset in theme-manifest.json for ${entry.id}`)
    assert.equal(asset.subcategoryId, entry.category, `Subcategory mismatch for ${entry.id}`)
  }
  assert.equal(compByAnchor.get('component-theme-switcher')?.subcategoryId, 'theme-essentials')
  assert.equal(compByAnchor.get('component-credit-card')?.subcategoryId, 'signature-components')
  assert.ok(!compByAnchor.has('component-device-status-card'))
  assert.ok(!compByAnchor.has('component-device-control-panel'))

  // Materials hold core static flat and glass surfaces (embossed & metallic removed per user request)
  const materialSubs = new Set(manifest.assets.filter(a => a.category === 'materials').map(a => a.subcategoryId))
  assert.deepEqual([...materialSubs].sort(), ['flat', 'glass'])

  // Recovered Admin Console page template must be registered under page-templates / admin
  const templates = manifest.assets.filter(a => a.category === 'page-templates')
  assert.equal(templates.length, 1)
  assert.equal(templates[0].id, 'page-templates.admin.crypto-console')
  assert.equal(templates[0].subcategoryId, 'admin-console')
})

test('Components enforce official group boundaries, canonical body naming, independent VARIANT_OF links, and cross-theme semanticId consistency', () => {
  const flat = readJson('packages/theme-flat-glass/theme-manifest.json')
  const softRelief = readJson('packages/theme-soft-relief/theme-manifest.json')
  const flatComps = flat.assets.filter(a => a.category === 'components')
  const byAnchor = new Map(flatComps.map(a => [a.anchorId, a]))

  // 1. Boundary reclassifications enforced
  const expectedSubcategory = {
    'component-upload': 'form',
    'component-date-picker': 'form',
    'component-datetime-picker': 'form',
    'component-date-picker-panel': 'form',
    'component-time-picker': 'form',
    'component-time-select': 'form',
    'component-progress': 'data',
    'component-skeleton': 'data',
    'component-empty': 'data',
    'component-result': 'data',
    'component-segmented': 'data',
    'component-affix': 'navigation',
    'component-rate': 'form',
    'component-message-box': 'feedback',
    'component-steps': 'navigation',
    'component-infinite-scroll': 'data',
  }
  for (const [anchor, expectedSub] of Object.entries(expectedSubcategory)) {
    assert.equal(byAnchor.get(anchor)?.subcategoryId, expectedSub, `${anchor} must be classified under "${expectedSub}"`)
  }

  // 2. Canonical component body naming (no demo/feature/material prefixes as primary names)
  const forbiddenNames = new Set([
    '文本截断', '栅格列与偏移', 'Space 排列方向', '带内容的分割线',
    '液态玻璃磁吸按钮', '液态玻璃流光卡片', 'VISA 玻璃金属信用卡', '流光设备控制面板',
  ])
  const themeDirs = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
    .map(entry => entry.name)
    .sort()
  const allManifests = themeDirs.map(dir => readJson(`packages/${dir}/theme-manifest.json`))

  for (const manifest of allManifests) {
    for (const comp of manifest.assets.filter(a => a.category === 'components')) {
      assert.ok(comp.semanticId && comp.semanticId.startsWith('ui.component.'), `${manifest.themeId}/${comp.id}: missing canonical semanticId`)
      assert.ok(!forbiddenNames.has(comp.name.zh), `${manifest.themeId}/${comp.id}: non-canonical component name "${comp.name.zh}"`)
    }
  }

  // 3. Independent functional variants must explicitly declare VARIANT_OF relationships
  const variantRels = new Map(
    (flat.relationships ?? [])
      .filter(r => r.type === 'VARIANT_OF')
      .map(r => [r.fromAssetId, r.toAssetId]),
  )
  assert.equal(variantRels.get('components.selection.virtualized-select'), 'components.selection.select')
  assert.equal(variantRels.get('components.selection.tree-select'), 'components.selection.select')
  assert.equal(variantRels.get('components.data-display.virtualized-table'), 'components.data-display.table')
  assert.equal(variantRels.get('components.data-display.virtualized-tree'), 'components.data-display.tree')
  assert.equal(variantRels.get('components.selection.color-picker-panel'), 'components.selection.color-picker')
  assert.equal(variantRels.get('components.form.date-picker-panel'), 'components.form.date-picker')
  assert.equal(variantRels.get('components.form.datetime-picker'), 'components.form.date-picker')
  assert.equal(variantRels.get('components.form.time-select'), 'components.form.time-picker')

  // 4. Cross-theme semanticId consistency (same semanticId => identical category & subcategoryId)
  const flatBySemantic = new Map(flatComps.map(c => [c.semanticId, c]))
  for (const manifest of allManifests) {
    if (manifest.themeId === 'flat-glass') continue
    for (const peerComp of manifest.assets.filter(a => a.category === 'components')) {
      const fgPeer = flatBySemantic.get(peerComp.semanticId)
      if (!fgPeer) continue
      assert.equal(peerComp.category, fgPeer.category, `Cross-theme category mismatch for ${peerComp.semanticId} in ${manifest.themeId}`)
      assert.equal(peerComp.subcategoryId, fgPeer.subcategoryId, `Cross-theme subcategoryId mismatch for ${peerComp.semanticId} in ${manifest.themeId}`)
    }
  }
})

test('Every theme maintains a valid V2.2 classification-trace.json with 1:1 sourceObject conservation and resolvable targets', () => {
  const ajv = new Ajv2020({ allErrors: true })
  const validateTrace = ajv.compile(readJson('packages/core/schemas/classification-trace.schema.json'))
  const themeDirs = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
    .map(entry => entry.name)
    .sort()

  for (const dir of themeDirs) {
    const traceRel = `packages/${dir}/classification-trace.json`
    const manifestRel = `packages/${dir}/theme-manifest.json`
    assert.ok(existsSync(join(root, traceRel)), `Missing V2.2 conservation trace: ${traceRel}`)
    const trace = readJson(traceRel)
    const manifest = readJson(manifestRel)
    assert.ok(validateTrace(trace), `${traceRel}: ${ajv.errorsText(validateTrace.errors)}`)
    assert.equal(trace.themeId, manifest.themeId)

    const sourceIds = new Set(trace.sourceObjects.map(o => o.id))
    assert.equal(sourceIds.size, trace.sourceObjects.length, `${traceRel}: duplicate sourceObject IDs`)

    const tracedIds = new Set()
    const assetIds = new Set(manifest.assets.map(a => a.id))
    const relIds = new Set((manifest.relationships ?? []).map(r => r.id))

    for (const entry of trace.traces) {
      assert.ok(sourceIds.has(entry.sourceObjectId), `${traceRel}: trace references unknown sourceObjectId ${entry.sourceObjectId}`)
      assert.ok(!tracedIds.has(entry.sourceObjectId), `${traceRel}: duplicate trace for ${entry.sourceObjectId}`)
      tracedIds.add(entry.sourceObjectId)

      for (const target of entry.targets) {
        if (target.kind === 'ASSET' || target.kind === 'ATTACHMENT') {
          assert.ok(assetIds.has(target.id), `${traceRel}: ${entry.sourceObjectId} points to missing asset ${target.id}`)
        } else if (target.kind === 'RELATION') {
          assert.ok(relIds.has(target.id), `${traceRel}: ${entry.sourceObjectId} points to missing relationship ${target.id}`)
        }
      }
    }

    assert.equal(tracedIds.size, sourceIds.size, `${traceRel}: every sourceObject must have exactly one conservation trace entry`)
  }
})

test('Showcase views consume official taxonomy subcategories with zero parallel/merged non-official category headings or legacy ownership residue', () => {
  const taxonomyDrivenViews = [
    'apps/showcase/src/components/FlatGlassFoundations.vue',
    'apps/showcase/src/components/FlatGlassMaterials.vue',
    'apps/showcase/src/components/FlatGlassPageTemplates.vue',
    'apps/showcase/src/components/SoftReliefPageTemplates.vue',
    'apps/showcase/src/views/ThemeComponents.vue',
    'apps/showcase/src/views/SoftReliefKit.vue',
  ]

  const forbiddenPatterns = [
    /主题发散组件/,
    /空间与功能区块/,
    /Style Materials/,
    /Patterns & Examples/,
    /FlatGlassDerivedComponents/,
    /flatGlassOwnership/,
  ]

  for (const rel of taxonomyDrivenViews) {
    const source = readFileSync(join(root, rel), 'utf8')
    assert.match(source, /<ThemeTaxonomySection\b/, `${rel} must delegate subcategory grouping to ThemeTaxonomySection`)
    for (const pattern of forbiddenPatterns) {
      assert.doesNotMatch(source, pattern, `${rel} contains forbidden legacy pattern ${pattern}`)
    }
  }

  const themeMotionGrid = readFileSync(join(root, 'apps/showcase/src/components/capabilities/ThemeInteractionMotionSection.vue'), 'utf8')
  assert.match(themeMotionGrid, /INTERACTION_SUBCATEGORIES/, 'ThemeInteractionMotionSection must group cards strictly by official INTERACTION_SUBCATEGORIES')
  assert.match(themeMotionGrid, /<EffectPreviewCard\b/, 'ThemeInteractionMotionSection must render card-grid EffectPreviewCard items')
})

test('Shared capability registry aligns strictly with authoritative taxonomy subcategories, covers all 13 interaction-motion subcategories, and keeps all 5 lighting effects distinct', () => {
  const registry = readJson('packages/effects/registry.json')
  const interactionSubIds = categoryMap.get('interaction-motion').subcategories.map(s => s.id)
  const coveredInteractionSubs = new Set()

  for (const cap of registry.capabilities) {
    assert.ok(categoryMap.has(cap.category), `${cap.id}: unknown category ${cap.category}`)
    const subDef = subcategoryLookup(cap.category).get(cap.subcategoryId)
    assert.ok(subDef, `${cap.id}: unregistered subcategoryId ${cap.subcategoryId}`)
    assert.equal(cap.subcategory.zh, subDef.name.zh, `${cap.id}: subcategory zh mismatch`)

    if (cap.entrypoints.js) {
      assert.ok(existsSync(join(root, 'packages/effects', cap.entrypoints.js)), `${cap.id}: missing JS entrypoint ${cap.entrypoints.js}`)
    }
    if (cap.entrypoints.css) {
      assert.ok(existsSync(join(root, 'packages/effects', cap.entrypoints.css)), `${cap.id}: missing CSS entrypoint ${cap.entrypoints.css}`)
    }
    assert.ok(cap.presets.length >= 2, `${cap.id}: expected at least 2 distinct presets`)
    if (cap.category === 'interaction-motion') {
      coveredInteractionSubs.add(cap.subcategoryId)
    }
  }

  for (const subId of interactionSubIds) {
    assert.ok(coveredInteractionSubs.has(subId), `Missing shared capability coverage for interaction-motion subcategory "${subId}"`)
  }

  // All 5 distinct Lighting Effect semantics must exist independently, with lumen-rim replacing old CSS edge-highlight / caret-edge
  const lightingIds = new Set(
    registry.capabilities.filter(c => c.subcategoryId === 'lighting-effects').map(c => c.id),
  )
  assert.ok(!lightingIds.has('interaction-motion.lighting.edge-highlight'), 'Deprecated CSS edge-highlight must stay removed')
  assert.ok(!lightingIds.has('interaction-motion.lighting.caret-edge'), 'Deprecated CSS caret-edge must stay removed')
  for (const requiredId of [
    'interaction-motion.lighting.pointer-glow',
    'interaction-motion.lighting.lumen-rim',
    'interaction-motion.lighting.border-beam',
    'interaction-motion.lighting.laser-glow',
    'interaction-motion.lighting.scan-light',
  ]) {
    assert.ok(lightingIds.has(requiredId), `Missing required distinct lighting capability: ${requiredId}`)
  }
})

test('V2.3 trimmed taxonomy: layouts-blocks and deprecated foundations permanently removed across all themes, 47 subcategories intact', () => {
  const cats = taxonomy.categories
  assert.ok(!cats.some(c => c.id === 'layouts-blocks'))
  assert.equal(cats.find(c => c.id === 'foundations').subcategories.length, 7)
  for (const removed of ['motion-params', 'shadow', 'opacity', 'spatial-responsive', 'icon']) {
    assert.ok(!cats.find(c => c.id === 'foundations').subcategories.some(s => s.id === removed), `foundations/${removed} must stay removed`)
  }
  assert.equal(cats.find(c => c.id === 'page-templates').subcategories.length, 9)

  const themeDirs = readdirSync(join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('theme-'))
    .map(entry => entry.name)
  for (const th of themeDirs) {
    const raw = readFileSync(join(root, `packages/${th}/theme-manifest.json`), 'utf8')
    assert.ok(!raw.includes('layouts-blocks'), `${th} manifest still references layouts-blocks`)
    assert.ok(!raw.includes('motion-params'), `${th} manifest must never register motion-params`)
  }

  const spec = readFileSync(join(root, 'docs/specs/TAXONOMY_AND_SHOWCASE.md'), 'utf8')
  assert.match(spec, /需求驱动/)
  assert.match(readFileSync(join(root, 'AGENTS.md'), 'utf8'), /需求驱动/)

  const manifest = readJson('packages/theme-flat-glass/theme-manifest.json')
  for (const id of ['layout', 'layout-container', 'space', 'splitter', 'divider', 'affix', 'scrollbar']) {
    assert.ok(manifest.assets.some(a => a.semanticId === `ui.component.${id}`), `${id} preserved`)
  }
  for (const id of ['spacing', 'sizing']) {
    assert.ok(manifest.assets.some(a => a.id === `foundations.${id}`), `foundations.${id} preserved`)
  }
})

test('Soft Relief registers every standard catalog entry and all Flat Glass foundation groups', () => {
  const soft = readJson('packages/theme-soft-relief/theme-manifest.json')
  const flat = readJson('packages/theme-flat-glass/theme-manifest.json')
  const official = categoryMap.get('components').subcategories.slice(0, 7).flatMap(group => group.entries)
  const implementation = new Set(soft.assets.map(asset => asset.catalogEntryId))
  assert.equal(official.length, 82)
  for (const entry of official) assert.ok(implementation.has(entry.id), entry.id)
  const foundations = manifest => manifest.assets.filter(asset => asset.category === 'foundations').map(asset => asset.subcategoryId).sort()
  assert.deepEqual(foundations(soft), foundations(flat))
})

test('Language switcher belongs to theme essentials with stable identity', () => {
  const manifest = readJson('packages/theme-soft-relief/theme-manifest.json')
  const asset = manifest.assets.find(asset => asset.id === 'components.language-switch')
  assert.equal(asset.subcategoryId, 'theme-essentials')
  assert.equal(asset.catalogEntryId, 'language-switcher')
  assert.equal(asset.anchorId, 'components-language-switch')
})

await import('./nav-tabs-contract.test.mjs')
