import taxonomyData from '../../../../packages/core/taxonomy/ui-theme-taxonomy.json'

export type TaxonomyCategoryId =
  | 'foundations'
  | 'materials'
  | 'interaction-motion'
  | 'components'
  | 'layouts-blocks'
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
}

export interface TaxonomyCategory {
  id: TaxonomyCategoryId
  name: BilingualText
  responsibility: BilingualText
  subcategories: TaxonomySubcategory[]
}

export interface ThemeManifestAsset {
  id: string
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

export interface ThemeManifest {
  schemaVersion: string
  taxonomyAuthority: string
  themeId: string
  themeName: BilingualText
  categories: TaxonomyCategoryId[]
  assets: ThemeManifestAsset[]
  coverage: ThemeManifestCoverage[]
  relationships?: Array<{
    id: string
    fromAssetId: string
    toAssetId: string
    type: string
    applicability?: string
    conditions?: string[]
    note: string
  }>
}

/**
 * Single authoritative taxonomy source consumed from @veyra-ui/core/taxonomy.
 * Contains the 6 top-level categories and all 63 initial subcategories verbatim
 * from `ui-theme-classification`. Never duplicate category tables in views.
 */
export const AUTHORITATIVE_TAXONOMY = taxonomyData as unknown as {
  schemaVersion: string
  authority: string
  topLevelCount: number
  initialSubcategoryCount: number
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

const LEGACY_SECTION_ALIASES: Record<string, TaxonomyCategoryId> = {
  extended: 'layouts-blocks',
  examples: 'layouts-blocks',
  patterns: 'layouts-blocks',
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
  )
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
    const matchedAsset = manifest.assets.find(asset => asset.anchorId === cleanHash)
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
