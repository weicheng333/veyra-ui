import taxonomyData from '@veyra-ui/core/taxonomy'

export type TaxonomyCategoryId =
  | 'foundations'
  | 'materials'
  | 'interaction-motion'
  | 'components'
  | 'page-templates'

export type DesignSource = 'reconstructed' | 'adapted' | 'derived'
export type ImplementationSource = 'shared' | 'theme-specific'

export interface BilingualText {
  zh: string
  en: string
}

export interface TaxonomySubcategory {
  id: string
  name: BilingualText
  description?: BilingualText
  origin: 'initial' | 'extended'
  extensionRationale?: string
  entries?: { id: string; name: BilingualText; docsPath?: string; themePreview?: boolean }[]
}

export interface TaxonomyCategory {
  id: TaxonomyCategoryId
  name: BilingualText
  responsibility: BilingualText
  subcategories: TaxonomySubcategory[]
}

export interface ThemeManifestAsset {
  id: string
  semanticId?: string
  catalogEntryId?: string
  docsUrl?: string
  anchorId: string
  name: BilingualText
  category: TaxonomyCategoryId
  subcategoryId: string
  subcategory: BilingualText
  designSource: DesignSource
  implementationSource: ImplementationSource
  capabilityId?: string
  purpose: BilingualText
  tags?: string[]
  tokens?: string[]
  references?: {
    foundations?: string[]
    materials?: string[]
    interactionMotion?: string[]
    components?: string[]
  }
  implementationRefs?: string[]
  carriers?: string[]
  legacyAliases?: string[]
}

export interface ThemeManifestCoverage {
  category: TaxonomyCategoryId
  status: 'PRESENT' | 'PARTIAL' | 'NOT_PRESENT' | 'NOT_APPLICABLE'
  rationale: string
}

export interface ThemeManifestRelationship {
  id: string
  fromAssetId: string
  toAssetId: string
  type: string
  applicability?: string
  conditions?: string[]
  note: string
}

export interface ThemeManifest {
  schemaVersion: string
  taxonomyAuthority: string
  themeId: string
  themeName: BilingualText
  categories: TaxonomyCategoryId[]
  assets: ThemeManifestAsset[]
  coverage: ThemeManifestCoverage[]
  relationships?: ThemeManifestRelationship[]
}

export interface GroupedSubcategoryAssets {
  subcategory: TaxonomySubcategory
  assets: ThemeManifestAsset[]
}

export interface SidebarDirectoryGroup {
  id: string
  label: string
  count: number
  items: Array<{ id: string; assetId: string; label: string }>
}

export interface ResolvedAssetRelationship {
  id: string
  direction: 'outgoing' | 'incoming'
  type: string
  applicability?: string
  note: string
  targetAsset: ThemeManifestAsset
}

/**
 * Single authoritative taxonomy source consumed from @veyra-ui/core/taxonomy.
 * Preserves five theme sections, with a project-owned component catalog.
 */
export const AUTHORITATIVE_TAXONOMY = taxonomyData as unknown as {
  schemaVersion: string
  authority: string
  topLevelCount: number
  initialSubcategoryCount: number
  componentCatalogVersion: string
  categories: TaxonomyCategory[]
}

export const CANONICAL_CATEGORIES: ReadonlyArray<{
  id: TaxonomyCategoryId
  zh: string
  en: string
}> = AUTHORITATIVE_TAXONOMY.categories.map(cat => ({
  id: cat.id,
  zh: cat.name.zh,
  en: cat.name.en,
}))

export function getCategoryDefinition(id: TaxonomyCategoryId): TaxonomyCategory {
  const found = AUTHORITATIVE_TAXONOMY.categories.find(cat => cat.id === id)
  if (!found) throw new Error(`Unknown taxonomy category: ${id}`)
  return found
}

export function getCategoryLabel(id: TaxonomyCategoryId, locale: string): string {
  const cat = getCategoryDefinition(id)
  return locale === 'zh-CN' ? cat.name.zh : cat.name.en
}

export function getSubcategories(categoryId: TaxonomyCategoryId): TaxonomySubcategory[] {
  return getCategoryDefinition(categoryId).subcategories
}

export function getSubcategory(categoryId: TaxonomyCategoryId, subcategoryId: string): TaxonomySubcategory | undefined {
  return getSubcategories(categoryId).find(sub => sub.id === subcategoryId)
}

export function getSubcategoryLabel(categoryId: TaxonomyCategoryId, subcategoryId: string, locale: string): string {
  const sub = getSubcategory(categoryId, subcategoryId)
  if (!sub) return subcategoryId
  return locale === 'zh-CN' ? sub.name.zh : sub.name.en
}

export const COMPONENT_SUBCATEGORIES = getSubcategories('components')
/** Catalog-only references are not registered theme implementations. */
export function withComponentCatalog(manifest: ThemeManifest): ThemeManifest {
  const implemented = new Set(manifest.assets.filter(asset => asset.category === 'components').map(asset => asset.catalogEntryId))
  const references = COMPONENT_SUBCATEGORIES.flatMap(group =>
    (group.entries ?? []).filter(entry => entry.docsPath && !implemented.has(entry.id)).map((entry): ThemeManifestAsset => ({
      id: `catalog.${entry.id}`, anchorId: `catalog-${entry.id}`, name: entry.name,
      category: 'components', subcategoryId: group.id, subcategory: group.name, catalogEntryId: entry.id,
      designSource: 'adapted', implementationSource: 'shared',
      docsUrl: `https://element-plus.org/zh-CN/component/${entry.docsPath}.html`,
      purpose: { zh: '当前主题暂无示例，可查阅官方文档。', en: 'No example in this theme. See the official documentation.' },
    })),
  )
  return { ...manifest, assets: [...manifest.assets, ...references] }
}
export const INTERACTION_SUBCATEGORIES = getSubcategories('interaction-motion')

export const DESIGN_SOURCE_LABELS: Record<DesignSource, BilingualText> = {
  reconstructed: { zh: '原始复现', en: 'Reconstructed' },
  adapted: { zh: '标准适配', en: 'Adapted' },
  derived: { zh: '主题发散', en: 'Derived' },
}

export const IMPLEMENTATION_SOURCE_LABELS: Record<ImplementationSource, BilingualText> = {
  shared: { zh: '共享能力', en: 'Shared' },
  'theme-specific': { zh: '主题专属', en: 'Theme-specific' },
}

export const RELATIONSHIP_TYPE_LABELS: Record<string, BilingualText> = {
  USES: { zh: '引用', en: 'Uses' },
  VARIANT_OF: { zh: '变体自', en: 'Variant of' },
  COMPOSED_OF: { zh: '由以下构成', en: 'Composed of' },
  APPLIES_TO: { zh: '适用于', en: 'Applies to' },
  NESTED_IN: { zh: '嵌套于', en: 'Nested in' },
  COMBINES_WITH: { zh: '组合搭配', en: 'Combines with' },
  MAY_CONFLICT_WITH: { zh: '组合冲突', en: 'May conflict with' },
  SIMILAR_TO: { zh: '相似候选', en: 'Similar to' },
}

const LEGACY_SECTION_ALIASES: Record<string, TaxonomyCategoryId> = {
  'style-materials': 'materials',
}

export function activeSectionsForManifest(manifest: ThemeManifest) {
  const presentCategories = new Set(
    manifest.coverage
      .filter(entry => entry.status === 'PRESENT' || entry.status === 'PARTIAL')
      .map(entry => entry.category),
  )
  return CANONICAL_CATEGORIES.filter(category =>
    presentCategories.has(category.id) && manifest.assets.some(asset => asset.category === category.id),
  ).map(category => ({
    ...category,
    count: manifest.assets.filter(asset => asset.category === category.id).length,
  }))
}

export function resolveSectionForManifest(
  manifest: ThemeManifest,
  requestedSection: unknown,
  hash: string,
  foundationHashLookup?: (hash: string) => boolean,
): TaxonomyCategoryId {
  if (hash.startsWith('#foundation-') || foundationHashLookup?.(hash)) {
    return 'foundations'
  }
  const active = activeSectionsForManifest(manifest)
  const activeIds = new Set(active.map(item => item.id))

  if (hash) {
    const cleanHash = hash.slice(1)
    const matchedAsset = manifest.assets.find(
      asset => asset.anchorId === cleanHash || asset.legacyAliases?.includes(cleanHash),
    )
    if (matchedAsset && activeIds.has(matchedAsset.category)) {
      return matchedAsset.category
    }
  }

  if (typeof requestedSection === 'string') {
    const normalized = LEGACY_SECTION_ALIASES[requestedSection] ?? (requestedSection as TaxonomyCategoryId)
    if (activeIds.has(normalized)) return normalized
  }

  if (activeIds.has('components')) return 'components'
  return active[0]?.id ?? 'foundations'
}

export function assetsByCategory(manifest: ThemeManifest, category: TaxonomyCategoryId): ThemeManifestAsset[] {
  return manifest.assets.filter(asset => asset.category === category)
}

function normalizeSearch(value: string): string {
  return value.toLowerCase().replace(/[\s_-]+/g, '')
}

export function filterAssetsByQuery(
  assets: readonly ThemeManifestAsset[],
  query: string,
  aliases?: Record<string, readonly string[]>,
): ThemeManifestAsset[] {
  const term = normalizeSearch(query.trim())
  if (!term) return [...assets]
  return assets.filter(asset => {
    const slug = asset.anchorId.replace(/^component-/, '')
    const haystacks = [
      asset.id,
      asset.anchorId,
      slug,
      asset.name.zh,
      asset.name.en,
      asset.subcategory.zh,
      asset.subcategory.en,
      asset.purpose.zh,
      asset.purpose.en,
      ...(asset.tags ?? []),
      ...(aliases?.[slug] ?? []),
    ]
    return haystacks.some(item => item && normalizeSearch(item).includes(term))
  })
}

/**
 * Groups registered manifest assets strictly under official subcategories from
 * @veyra-ui/core/taxonomy. Empty subcategories are omitted automatically.
 */
export function groupAssetsBySubcategory(
  manifest: ThemeManifest,
  category: TaxonomyCategoryId,
  query = '',
  aliases?: Record<string, readonly string[]>,
): GroupedSubcategoryAssets[] {
  const matching = filterAssetsByQuery(assetsByCategory(manifest, category), query, aliases)
  const bySub = new Map<string, ThemeManifestAsset[]>()
  for (const asset of matching) {
    const bucket = bySub.get(asset.subcategoryId) ?? []
    bucket.push(asset)
    bySub.set(asset.subcategoryId, bucket)
  }
  return getSubcategories(category)
    .map(subcategory => ({
      subcategory,
      assets: (() => {
        const assets = bySub.get(subcategory.id) ?? []
        if (category !== 'components' || !subcategory.entries) return assets
        const order = new Map(subcategory.entries.map((entry, i) => [entry.id, i]))
        const rank = (asset: ThemeManifestAsset) => order.get(asset.catalogEntryId ?? '') ?? Infinity
        return [...assets].sort((a, b) => rank(a) - rank(b))
      })(),
    }))
    .filter(group => group.assets.length > 0)
}

/**
 * Generates sidebar navigation groups directly from registered manifest assets
 * and official taxonomy subcategories (1:1 synchronized with rendered sections).
 */
export function buildSidebarGroupsForCategory(
  manifest: ThemeManifest,
  category: TaxonomyCategoryId,
  locale: string,
  query = '',
  aliases?: Record<string, readonly string[]>,
): SidebarDirectoryGroup[] {
  const isZh = locale === 'zh-CN'
  return groupAssetsBySubcategory(manifest, category, query, aliases).map(group => ({
    id: group.subcategory.id,
    label: isZh ? group.subcategory.name.zh : group.subcategory.name.en,
    count: group.assets.length,
    items: group.assets.map(asset => ({
      id: asset.anchorId,
      assetId: asset.id,
      label: isZh ? asset.name.zh : asset.name.en,
    })),
  }))
}

/**
 * Resolves all incoming and outgoing classification relationships for an asset.
 */
export function relationshipsForAsset(
  manifest: ThemeManifest,
  assetId: string,
): ResolvedAssetRelationship[] {
  const byId = new Map(manifest.assets.map(asset => [asset.id, asset]))
  const results: ResolvedAssetRelationship[] = []
  for (const rel of manifest.relationships ?? []) {
    if (rel.fromAssetId === assetId) {
      const target = byId.get(rel.toAssetId)
      if (target) {
        results.push({
          id: rel.id,
          direction: 'outgoing',
          type: rel.type,
          applicability: rel.applicability,
          note: rel.note,
          targetAsset: target,
        })
      }
    } else if (rel.toAssetId === assetId) {
      const target = byId.get(rel.fromAssetId)
      if (target) {
        results.push({
          id: rel.id,
          direction: 'incoming',
          type: rel.type,
          applicability: rel.applicability,
          note: rel.note,
          targetAsset: target,
        })
      }
    }
  }
  return results
}
