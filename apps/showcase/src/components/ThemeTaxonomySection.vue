<script setup lang="ts">
import officialExampleGroups from './official/groups.json'
import { computed, defineAsyncComponent, inject, nextTick, provide, ref, useId, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ArrowRight, Grid, Monitor } from '@element-plus/icons-vue'
import { VIcon as FlatGlassIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VIcon as SoftReliefIcon } from '@veyra-ui/theme-soft-relief/icon'
import { VCatalogFilter as FlatGlassCatalogFilter } from '@veyra-ui/theme-flat-glass/catalog-filter'
import { VCatalogFilter as SoftReliefCatalogFilter } from '@veyra-ui/theme-soft-relief/catalog-filter'
import AssetCardPreview from './AssetCardPreview.vue'

const OfficialExamples = defineAsyncComponent(() => import('./official/OfficialExamples.vue'))
const ThemePrimitiveExample = defineAsyncComponent(() => import('./ThemePrimitiveExample.vue'))
import {
  getCategoryDefinition,
  groupAssetsBySubcategory,
  COMPONENT_SUBCATEGORIES,
  relationshipsForAsset,
  type TaxonomyCategoryId,
  type ThemeManifest,
} from '../data/themeTaxonomy'
import { INLINE_COMPONENT_DETAILS, TAXONOMY_TOOLBAR_TARGET, usesTaxonomyWorkbench, useTaxonomySelection } from '../composables/useTaxonomySelection'

const props = withDefaults(defineProps<{
  manifest: ThemeManifest
  category: TaxonomyCategoryId
  search?: string
  searchAliases?: Record<string, readonly string[]>
  leadZh?: string
  leadEn?: string
  templateRoute?: (assetId: string) => RouteLocationRaw | undefined
  surfaceVariant?: 'flat-glass' | 'soft-relief'
}>(), {
  search: '',
  surfaceVariant: 'flat-glass',
})

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const { selectedAnchorId, subcategory, selectAsset, clearSelection } = useTaxonomySelection()

const useWorkbench = computed(() => usesTaxonomyWorkbench(props.category))
const toolbarTarget = inject(TAXONOMY_TOOLBAR_TARGET, null)
const detailLabel = computed(() => {
  if (props.category === 'foundations') return copy('规范详情', 'Foundation Details')
  if (props.category === 'materials') return copy('材质详情', 'Material Details')
  return copy('组件详情', 'Component Details')
})
const directoryLabel = computed(() => {
  if (props.category === 'foundations') return copy('规范目录', 'Foundations directory')
  if (props.category === 'materials') return copy('材质目录', 'Materials directory')
  return copy('组件目录', 'Component directory')
})
const detailRailId = 'taxonomy-detail-rail-' + useId()
const compactDirectoryOpen = ref(false)
const compactDirectoryTrigger = ref<HTMLButtonElement>()
watch(selectedAnchorId, async () => {
  if (!compactDirectoryOpen.value) return
  const focusWasInDirectory = detailRail.value?.contains(document.activeElement)
  compactDirectoryOpen.value = false
  await nextTick()
  if (focusWasInDirectory && compactDirectoryTrigger.value?.getClientRects().length) {
    compactDirectoryTrigger.value.focus({ preventScroll: true })
  }
})
watch(() => Boolean(props.search.trim()), searching => {
  if (selectedAnchorId.value) compactDirectoryOpen.value = searching
})
const detailRail = ref<HTMLElement | null>(null)
const railAvailableHeight = ref<number>()
watch(detailRail, (rail, _, onCleanup) => {
  if (!rail) return
  let frame = 0
  const measure = () => {
    const available = window.innerHeight - Math.max(0, rail.getBoundingClientRect().top) - 16
    railAvailableHeight.value = Math.max(96, Math.floor(available))
  }
  const schedule = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(measure)
  }
  const observer = new ResizeObserver(schedule)
  const toolbar = toolbarTarget?.value?.parentElement
  if (toolbar) observer.observe(toolbar)
  if (rail.parentElement) observer.observe(rail.parentElement)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  measure()
  onCleanup(() => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  })
}, { flush: 'post' })

const primitiveEntries = new Set(COMPONENT_SUBCATEGORIES.flatMap(group =>
  (group.entries ?? []).filter(entry => entry.themePreview).map(entry => entry.id),
))
const inlineDetails = computed(() => props.category === 'components')
provide(INLINE_COMPONENT_DETAILS, inlineDetails)
const lastAsset = ref('')

const categoryDef = computed(() => getCategoryDefinition(props.category))
const groups = computed(() =>
  groupAssetsBySubcategory(props.manifest, props.category, props.search, props.searchAliases),
)

const orderedEntries = computed(() =>
  groups.value.filter(group => subcategory.value === 'all' || group.subcategory.id === subcategory.value).flatMap(group =>
    group.assets.map(asset => ({
      asset,
      subcategory: group.subcategory,
    })),
  ),
)

const visibleCatalogGroups = computed(() => groups.value.filter(group =>
  group.assets.length && (subcategory.value === 'all' || group.subcategory.id === subcategory.value),
))

const allCategoryEntries = computed(() =>
  groupAssetsBySubcategory(props.manifest, props.category).flatMap(group =>
    group.assets.map(asset => ({
      asset,
      subcategory: group.subcategory,
    })),
  ),
)

const selectedCategoryName = computed(() =>
  categoryDef.value.subcategories.find(group => group.id === subcategory.value)?.name[lang.value]
    ?? copy('全部分类', 'All categories'),
)
const totalVisibleAssets = computed(() => orderedEntries.value.length)
const visibleGroupCount = computed(() => new Set(orderedEntries.value.map(entry => entry.subcategory.id)).size)

const selectedIndex = computed(() => {
  if (!selectedAnchorId.value) return -1
  return orderedEntries.value.findIndex(item => item.asset.anchorId === selectedAnchorId.value)
})

const selectedEntry = computed(() => {
  if (!selectedAnchorId.value) return null
  if (selectedIndex.value >= 0) return orderedEntries.value[selectedIndex.value]
  return allCategoryEntries.value.find(({ asset }) =>
    asset.anchorId === selectedAnchorId.value || asset.legacyAliases?.includes(selectedAnchorId.value),
  ) ?? null
})

const suggestedAsset = computed(() =>
  allCategoryEntries.value.find(({ asset }) => asset.anchorId === lastAsset.value)
    ?? orderedEntries.value[0] ?? allCategoryEntries.value[0],
)
const directoryGroups = computed(() => groups.value.map(({ subcategory, assets }) => ({
  id: subcategory.id,
  label: subcategory.name[lang.value],
  items: assets.map(asset => ({ id: asset.anchorId, label: asset.name[lang.value] })),
})))
watch(selectedEntry, entry => {
  if (entry && useWorkbench.value) lastAsset.value = entry.asset.anchorId
}, { immediate: true })

const prevEntry = computed(() =>
  selectedIndex.value > 0 ? orderedEntries.value[selectedIndex.value - 1] : null,
)
const nextEntry = computed(() =>
  selectedIndex.value >= 0 && selectedIndex.value < orderedEntries.value.length - 1
    ? orderedEntries.value[selectedIndex.value + 1]
    : null,
)

const isSoft = computed(() => props.surfaceVariant === 'soft-relief')
const VIcon = computed(() => isSoft.value ? SoftReliefIcon : FlatGlassIcon)
const VCatalogFilter = computed(() => isSoft.value ? SoftReliefCatalogFilter : FlatGlassCatalogFilter)

function relationsFor(assetId: string) {
  return relationshipsForAsset(props.manifest, assetId)
}

function sourceLabel(source?: string) {
  if (!source) return copy('原生', 'Native')
  if (source === 'adapted') return copy('主题适配', 'Adapted')
  if (source === 'derived') return copy('主题衍生', 'Derived')
  if (source === 'reconstructed') return copy('原始复现', 'Reconstructed')
  if (source === 'element-plus-adapted') return 'Element Plus'
  if (source === 'theme-original') return copy('主题原创', 'Original')
  return source
}

async function openAsset(anchorId: string) {
  selectAsset(anchorId)
  await nextTick()
  if (useWorkbench.value) return
  const el = document.querySelector(`[data-taxonomy-category="${props.category}"]`)
  if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' })
}

watch(selectedAnchorId, async next => {
  if (!next || useWorkbench.value) return
  await nextTick()
  const target = document.getElementById(next)
  if (target) {
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
})
</script>

<template>
  <section
    class="taxonomy-section"
    :class="`is-${surfaceVariant}`"
    :data-taxonomy-category="category"
    :data-taxonomy-workbench="useWorkbench && selectedEntry ? '' : undefined"
    :aria-label="categoryDef.name[lang]"
  >
    <Teleport v-if="useWorkbench" :to="toolbarTarget ?? 'body'" :disabled="!toolbarTarget">
      <nav class="tx-view-switch" :class="isSoft ? 'billing-toggle' : 'fg-segmented'"
        :aria-label="copy('物料视图', 'Asset views')">
        <button type="button" :class="{ active: !selectedEntry, 'is-active': !isSoft && !selectedEntry, 'fg-segmented-item': !isSoft }"
          :aria-pressed="!selectedEntry" @click="selectedEntry && clearSelection()">
          <VIcon aria-hidden="true"><Grid /></VIcon>
          {{ copy('分类目录', 'Category Catalog') }}
        </button>
        <button type="button" :class="{ active: !!selectedEntry, 'is-active': !isSoft && !!selectedEntry, 'fg-segmented-item': !isSoft }"
          :aria-pressed="!!selectedEntry" :disabled="!suggestedAsset"
          @click="suggestedAsset && !selectedEntry && openAsset(suggestedAsset.asset.anchorId)">
          <VIcon aria-hidden="true"><Monitor /></VIcon>
          {{ detailLabel }}
        </button>
      </nav>
    </Teleport>

    <!-- Detail View Mode (single selected element with directory navigation) -->
    <template v-if="selectedEntry">
      <nav
        v-if="!useWorkbench"
        class="tx-detail-bar"
        :class="isSoft ? 'portal-card' : 'fg-card'"
        :aria-label="copy('物料详情导航', 'Asset detail navigation')"
      >
        <button
          type="button"
          class="tx-nav-btn"
          :class="isSoft ? 'button' : 'fg-button fg-control--compact'"
          data-taxonomy-back
          @click="clearSelection"
        >
          <VIcon aria-hidden="true"><ArrowLeft /></VIcon>
          <span>{{ copy(`返回「${categoryDef.name.zh}」目录`, `Back to ${categoryDef.name.en}`) }}</span>
        </button>

        <div class="tx-detail-crumb">
          <span class="tx-subcat-pill">{{ selectedEntry.subcategory.name[lang] }}</span>
          <strong class="tx-detail-name">{{ copy(selectedEntry.asset.name.zh, selectedEntry.asset.name.en) }}</strong>
          <small v-if="selectedIndex >= 0" class="tx-detail-pos">
            {{ selectedIndex + 1 }} / {{ orderedEntries.length }}
          </small>
        </div>

        <div class="tx-detail-pager">
          <div v-if="$slots['header-extra']" class="tx-detail-extra"><slot name="header-extra" /></div>
          <button
            type="button"
            class="tx-nav-btn"
            :class="isSoft ? 'button' : 'fg-button fg-control--compact'"
            :disabled="!prevEntry"
            @click="prevEntry && openAsset(prevEntry.asset.anchorId)"
          >
            <VIcon aria-hidden="true"><ArrowLeft /></VIcon>
            <span>{{ copy('上一项', 'Prev') }}</span>
          </button>
          <button
            type="button"
            class="tx-nav-btn"
            :class="isSoft ? 'button' : 'fg-button fg-control--compact'"
            :disabled="!nextEntry"
            @click="nextEntry && openAsset(nextEntry.asset.anchorId)"
          >
            <span>{{ copy('下一项', 'Next') }}</span>
            <VIcon aria-hidden="true"><ArrowRight /></VIcon>
          </button>
        </div>
      </nav>

      <div :class="{ 'tx-workbench': useWorkbench, 'tx-workbench--components': inlineDetails }">
        <button v-if="useWorkbench" ref="compactDirectoryTrigger" type="button" class="tx-compact-directory"
          :aria-controls="detailRailId" :aria-expanded="compactDirectoryOpen" @click="compactDirectoryOpen = !compactDirectoryOpen">
          {{ directoryLabel }}
          <VIcon class="tx-directory-chevron" aria-hidden="true"><ArrowRight /></VIcon>
        </button>
        <nav v-if="useWorkbench" :id="detailRailId" ref="detailRail" class="tx-detail-rail" :class="{ 'tx-detail-rail--open': compactDirectoryOpen }"
          :style="{ '--visible-rail-height': railAvailableHeight === undefined ? undefined : railAvailableHeight + 'px' }"
          :aria-label="directoryLabel">
          <h3 class="tx-rail-title">
            {{ directoryLabel }} <span>{{ groups.reduce((sum, group) => sum + group.assets.length, 0) }}</span>
          </h3>
          <component
            :is="VCatalogFilter"
            mode="accordion"
            accordion
            :groups="directoryGroups"
            :model-value="selectedEntry.asset.anchorId"
            :searching="!!search.trim()"
            :aria-label="directoryLabel"
            :empty-label="copy('没有匹配的物料', 'No matching assets')"
            @select="openAsset"
          />
        </nav>
        <div :key="selectedEntry.asset.id" class="tx-detail-stage" :data-detail-anchor="selectedEntry.asset.anchorId">
          <template v-if="selectedEntry.asset.catalogEntryId && officialExampleGroups.includes(selectedEntry.asset.catalogEntryId)">
            <section v-if="$slots[`asset-${selectedEntry.asset.id}`]" class="tx-featured-section" :aria-label="copy('主题特色示例', 'Featured theme showcase')">
              <slot
                :name="`asset-${selectedEntry.asset.id}`"
                :asset="selectedEntry.asset"
                :relations="relationsFor(selectedEntry.asset.id)"
              />
            </section>
            <OfficialExamples
              :asset="selectedEntry.asset"
              :theme="surfaceVariant"
              :has-featured="Boolean($slots[`asset-${selectedEntry.asset.id}`])"
            />
          </template>
          <ThemePrimitiveExample v-else-if="selectedEntry.asset.catalogEntryId && primitiveEntries.has(selectedEntry.asset.catalogEntryId)"
            :asset="selectedEntry.asset" :kind="selectedEntry.asset.catalogEntryId" :soft="isSoft" :english="lang === 'en'" />
          <article v-else-if="selectedEntry.asset.docsUrl">
            <h3>{{ selectedEntry.asset.name[lang] }}</h3>
            <p>{{ selectedEntry.asset.purpose[lang] }}</p>
            <a :href="selectedEntry.asset.docsUrl" target="_blank" rel="noopener noreferrer">{{ copy('查看 Element Plus 文档', 'Open Element Plus documentation') }}</a>
          </article>
          <slot
            v-else-if="$slots[`asset-${selectedEntry.asset.id}`]"
            :name="`asset-${selectedEntry.asset.id}`"
            :asset="selectedEntry.asset"
            :relations="relationsFor(selectedEntry.asset.id)"
          />
          <slot
            v-else
            name="asset"
            :asset="selectedEntry.asset"
            :relations="relationsFor(selectedEntry.asset.id)"
          />
        </div>
      </div>
    </template>

    <!-- Catalog Card Grid Mode (default section overview) -->
    <template v-else>
      <header class="taxonomy-section-head">
        <div>
          <h2 :id="`taxonomy-title-${category}`" class="taxonomy-section-title">
            {{ categoryDef.name[lang] }}
          </h2>
          <p class="taxonomy-section-lead">
            {{ copy(leadZh || categoryDef.responsibility.zh, leadEn || categoryDef.responsibility.en) }}
          </p>
        </div>
        <div class="taxonomy-section-meta">
          <span v-if="useWorkbench" class="taxonomy-stat-pill" role="status" data-taxonomy-count>
            {{ copy(`${selectedCategoryName} · ${totalVisibleAssets} 项物料`, `${selectedCategoryName} · ${totalVisibleAssets} assets`) }}
          </span>
          <span v-else class="taxonomy-stat-pill" data-taxonomy-count>
            {{ copy(`${totalVisibleAssets} 项物料 · ${visibleGroupCount} 组`, `${totalVisibleAssets} assets · ${visibleGroupCount} groups`) }}
          </span>
          <slot name="header-extra" />
        </div>
      </header>

      <p v-if="!orderedEntries.length" class="taxonomy-empty" role="status">
        {{ copy('当前筛选条件下未找到匹配物料。', 'No matching assets in this category.') }}
      </p>

      <div v-else-if="category === 'components'" class="tx-component-index">
        <section v-for="{ subcategory: group, assets } in visibleCatalogGroups" :key="group.id"
          class="tx-index-group" :aria-label="group.name[lang]">
          <h3 class="tx-index-heading">{{ group.name[lang] }} <span>{{ assets.length }}</span></h3>
          <ul class="tx-index-entries">
            <li v-for="asset in assets" :key="asset.id" :data-taxonomy-subcategory="group.id">
              <button type="button" class="tx-index-entry" :data-card-anchor="asset.anchorId" :data-asset-id="asset.id"
                @click="openAsset(asset.anchorId)">
                <span class="tx-index-name">{{ asset.name[lang] }}</span>
                <span class="tx-index-meta">{{ asset.docsUrl ? 'Element Plus' : sourceLabel(asset.designSource) }}</span>
                <VIcon aria-hidden="true"><ArrowRight /></VIcon>
              </button>
            </li>
          </ul>
        </section>
      </div>

      <div v-else class="tx-card-grid">
        <div v-for="{ asset, subcategory: group } in orderedEntries" :key="asset.id"
          class="tx-card-item" :data-taxonomy-subcategory="group.id">
          <component
            :is="templateRoute?.(asset.id) ? RouterLink : 'button'"
            v-bind="templateRoute?.(asset.id) ? { to: templateRoute(asset.id) } : { type: 'button' }"
            class="tx-card"
            :class="isSoft ? 'portal-card is-soft-relief' : 'fg-card is-flat-glass'"
            :data-card-anchor="asset.anchorId"
            :data-asset-id="asset.id"
            @click="!templateRoute?.(asset.id) && openAsset(asset.anchorId)"
          >
            <div class="tx-card-well" :class="isSoft ? 'lk-well' : 'fg-stage-well'">
              <span v-if="!asset.docsUrl" class="tx-source-tag">{{ sourceLabel(asset.designSource) }}</span>
              <AssetCardPreview v-if="!asset.docsUrl" :asset="asset" :surface-variant="surfaceVariant" />
            </div>

            <div class="tx-card-body">
              <div class="tx-card-head">
                <h3 class="tx-card-title">{{ copy(asset.name.zh, asset.name.en) }}</h3>
              </div>
              <p class="tx-card-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
              <div class="tx-card-foot">
                <span class="tx-chip">{{ group.name[lang] }}</span>
                <span class="tx-cta">
                  {{ templateRoute?.(asset.id) ? copy('全屏预览', 'Full-screen preview') : copy('查看详情', 'Inspect') }}
                  <VIcon :size="12" aria-hidden="true"><ArrowRight /></VIcon>
                </span>
              </div>
            </div>
          </component>

        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.taxonomy-section {
  --tx-fg: var(--fg, var(--fg-text-primary, #e7e7e9));
  --tx-muted: var(--muted, var(--fg-text-secondary, #9999a2));
  --tx-line: var(--line, var(--fg-divider, rgba(255, 255, 255, 0.1)));
  --tx-accent: var(--fg-accent-primary, var(--accent, #f56a1c));
  --tx-pill-bg: color-mix(in srgb, var(--tx-fg) 8%, transparent);
  display: grid;
  gap: 8px;
}
.taxonomy-section.is-soft-relief {
  --tx-accent: var(--accent, #9a5a00);
}
.tx-view-switch {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
}
.tx-view-switch > button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: var(--taxonomy-control-height, 44px);
  padding: 0 13px;
  border-radius: 10px;
  font-size: 13px;
  white-space: nowrap;
}
.tx-workbench {
  display: grid;
  grid-template-columns: minmax(160px, 244px) minmax(0, 1fr);
  align-items: start;
  gap: 20px;
}
.tx-workbench--components { grid-template-columns: minmax(160px, 244px) minmax(0, 1fr); }
.tx-detail-rail {
  --rail-top: calc(var(--kit-sticky-top, 90px) + var(--taxonomy-toolbar-height, 0px) + 12px);
  position: sticky;
  top: var(--rail-top);
  max-height: calc(100dvh - var(--rail-top) - 16px);
  min-width: 0;
  overflow: auto;
  padding: 14px;
  border-radius: 16px;
}
.tx-detail-rail {
  grid-column: 1;
  justify-self: stretch;
  text-align: start;
  box-sizing: border-box;
  max-height: min(var(--visible-rail-height, 100dvh), calc(100dvh - var(--rail-top) - 16px));
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 2px 12px;
  overflow: hidden;
  --directory-fg: var(--tx-fg);
  --directory-muted: var(--tx-muted);
  --directory-accent: var(--tx-accent);
}
.tx-rail-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  color: var(--tx-fg);
  font-size: var(--uds-type-body-size, 16px);
  line-height: var(--uds-type-body-leading, 1.5);
  font-weight: 600;
}
.tx-rail-title span {
  font-size: var(--uds-type-caption-size, 12px);
  font-weight: var(--uds-type-caption-weight, 500);
  color: var(--tx-muted);
  font-variant-numeric: tabular-nums;
}
.tx-detail-extra { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; }
@media (max-width: 1000px) {
  .tx-workbench { grid-template-columns: minmax(135px, 180px) minmax(0, 1fr); }
}
.tx-compact-directory { display: none; }
@media (max-width: 960px) {
  .tx-workbench { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .tx-compact-directory {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    justify-self: start;
    min-height: 44px;
    padding-inline: 12px;
    border: 1px solid var(--tx-line);
    border-radius: 8px;
    background: transparent;
    color: var(--tx-fg);
    font: inherit;
    cursor: pointer;
  }
  .tx-compact-directory[aria-expanded="true"] .tx-directory-chevron { transform: rotate(90deg); }
  .tx-detail-rail:not(.tx-detail-rail--open) { display: none; }
  .tx-detail-rail { position: static; max-height: min(38dvh, 260px); }
}
.taxonomy-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--tx-line);
}
.taxonomy-section-title {
  margin: 0;
  color: var(--tx-fg);
}
.taxonomy-section-lead {
  margin: 6px 0 0;
  max-width: 72ch;
  color: var(--tx-muted);
  line-height: 1.65;
}
.taxonomy-section-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.taxonomy-stat-pill {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  background: var(--tx-pill-bg);
  color: var(--tx-muted);
}
/* The catalog is an index; interactive previews belong in the detail stage. */
.tx-component-index { container: component-index / inline-size; display: grid; gap: 24px; margin-block-start: 12px; }
.tx-index-group { min-inline-size: 0; }
.tx-index-heading { display: flex; align-items: baseline; gap: 8px; margin: 0 0 6px; font-size: var(--uds-type-body-size, 16px); }
.tx-index-heading span, .tx-index-meta { color: var(--tx-muted); font-size: var(--uds-type-caption-size, 12px); font-weight: 400; }
.tx-index-entries {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  list-style: none;
  margin: 0;
  padding: 0;
  column-gap: 16px;
}
@container component-index (max-width: 820px) {
  .tx-index-entries { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container component-index (max-width: 440px) {
  .tx-index-entries { grid-template-columns: minmax(0, 1fr); }
}
.tx-index-entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 8px;
  inline-size: 100%;
  min-block-size: 44px;
  padding: 8px;
  border: 0;
  border-block-end: 1px solid var(--tx-line);
  background: transparent;
  color: var(--tx-fg);
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.tx-index-name { overflow-wrap: anywhere; }
.tx-index-entry:hover { background: var(--tx-pill-bg); }
.tx-index-entry:focus-visible { outline: 2px solid var(--tx-accent); outline-offset: -2px; }

.tx-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 268px), 1fr));
  gap: 16px;
  margin-top: 12px;
}
.tx-card-item {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.tx-template-spec {
  align-self: start;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: var(--tx-accent);
  cursor: pointer;
}
.tx-card {
  flex: 1;
  text-decoration: none;
  width: 100%;
  text-align: start;
  display: flex;
  flex-direction: column;
  padding: 14px !important;
  border-radius: 20px;
  cursor: pointer;
  color: var(--tx-fg);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease, box-shadow 0.2s ease;
}
.tx-card:hover {
  transform: translateY(-2px);
}
.tx-card.is-flat-glass:hover {
  border-color: color-mix(in srgb, var(--tx-accent) 46%, var(--tx-line));
}
.tx-card-well {
  position: relative;
  width: 100%;
  height: 106px;
  border-radius: 14px;
  overflow: hidden;
  display: grid;
  place-items: center;
}
.tx-card-well.fg-stage-well {
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.08));
}
.tx-source-tag {
  position: absolute;
  top: 8px;
  right: 9px;
  z-index: 2;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  color: var(--tx-muted);
  background: color-mix(in srgb, var(--tx-fg) 8%, transparent);
}
.tx-card-body {
  padding: 12px 4px 2px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  flex: 1;
}
.tx-card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.tx-card-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 650;
  line-height: 1.35;
  color: var(--tx-fg);
}
.tx-card-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--tx-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}
.tx-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  margin-top: 2px;
  border-top: 1px solid var(--tx-line);
}
.tx-chip {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 7px;
  color: var(--tx-muted);
  background: var(--tx-pill-bg);
}
.tx-cta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--tx-accent);
  white-space: nowrap;
}

.tx-detail-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px !important;
  border-radius: 16px;
  margin-bottom: 12px;
}
.tx-detail-crumb {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.tx-subcat-pill {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--tx-pill-bg);
  color: var(--tx-muted);
}
.tx-detail-name {
  font-size: 15px;
  color: var(--tx-fg);
}
.tx-detail-pos {
  font-size: 12px;
  color: var(--tx-muted);
  font-variant-numeric: tabular-nums;
}
.tx-detail-pager {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.tx-nav-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 11px;
  font-size: 12.5px;
  font-weight: 600;
}
.tx-nav-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.tx-detail-stage {
  min-width: 0;
}
.taxonomy-empty {
  margin: 18px 0;
  padding: 20px;
  border-radius: 16px;
  background: var(--tx-pill-bg);
  color: var(--tx-muted);
}

@media (min-width: 961px) {
  .taxonomy-section {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .taxonomy-section-head,
  .tx-detail-bar {
    flex: none;
  }
  .tx-component-index,
  .tx-card-grid {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    align-content: start;
    padding-bottom: 48px;
    padding-inline-end: 6px;
  }
  .tx-workbench {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    align-items: stretch;
  }
  .tx-detail-rail {
    position: static;
    top: auto;
    height: 100%;
    max-height: 100%;
    min-height: 0;
    overflow: hidden;
  }
  .tx-detail-stage {
    height: 100%;
    min-height: 0;
    overflow-y: auto;
    padding-bottom: 48px;
    padding-inline-end: 6px;
  }
}
</style>
