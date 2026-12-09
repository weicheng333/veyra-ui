<script setup lang="ts">
import { computed, provide, ref, useId, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { VInput as FlatGlassInput } from '@veyra-ui/theme-flat-glass/input'
import { VInput as SoftReliefInput } from '@veyra-ui/theme-soft-relief/input'
import { VCatalogFilter as FlatGlassCatalogFilter } from '@veyra-ui/theme-flat-glass/catalog-filter'
import { VCatalogFilter as SoftReliefCatalogFilter } from '@veyra-ui/theme-soft-relief/catalog-filter'
import { useI18n } from 'vue-i18n'
import { TAXONOMY_TOOLBAR_TARGET, usesTaxonomyWorkbench, useTaxonomySelection } from '../composables/useTaxonomySelection'

const props = defineProps<{
  variant: 'flat-glass' | 'soft-relief'
  section: string
  groups: { id: string; label: string; count: number }[]
}>()
const search = defineModel<string>('search', { required: true })
const subcategory = defineModel<string>('subcategory', { required: true })
const toolbar = ref<HTMLElement | null>(null)
const toolbarTarget = ref<HTMLElement | null>(null)
const toolbarHeight = ref(0)
const filterId = useId()
const filterOpen = ref(false)
const filterTrigger = ref<HTMLButtonElement>()
watch(() => props.section, () => { filterOpen.value = false })
const useWorkbench = computed(() => usesTaxonomyWorkbench(props.section))
provide(TAXONOMY_TOOLBAR_TARGET, toolbarTarget)

watch(toolbar, (element, _, onCleanup) => {
  if (!element) return
  const observer = new ResizeObserver(() => { toolbarHeight.value = element.offsetHeight })
  observer.observe(element)
  onCleanup(() => observer.disconnect())
})

const { selectedAnchorId, clearSelection } = useTaxonomySelection()
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en
const searchPlaceholder = computed(() => {
  if (!useWorkbench.value || !selectedAnchorId.value) {
    return copy('搜索物料名称或关键词…', 'Search assets or keywords…')
  }
  return props.section === 'components'
    ? copy('搜索目录，点击结果切换组件', 'Search the directory, then select a component')
    : copy('搜索目录，点击结果切换物料', 'Search the directory, then select an item')
})
const options = computed(() => [
  { id: 'all', label: copy('全部', 'All'), count: props.groups.reduce((sum, group) => sum + group.count, 0) },
  ...props.groups,
])

function choose(id: string) {
  if (selectedAnchorId.value) clearSelection()
  subcategory.value = id
  if (filterOpen.value) filterTrigger.value?.focus({ preventScroll: true })
  filterOpen.value = false
}
</script>

<template>
  <div class="theme-catalog-layout" :class="[`is-${variant}`, { 'has-workbench-toolbar': useWorkbench, 'has-detail-selection': useWorkbench && !!selectedAnchorId }]"
    :style="{ '--taxonomy-toolbar-height': useWorkbench ? toolbarHeight + 'px' : '0px' }">
    <header ref="toolbar" class="theme-catalog-toolbar">
      <div v-if="useWorkbench" ref="toolbarTarget" class="taxonomy-toolbar-switch" />
      <component :is="variant === 'soft-relief' ? SoftReliefInput : FlatGlassInput" v-model="search" type="search" clearable
        class="theme-catalog-search" :aria-label="copy('搜索物料', 'Search assets')"
        :placeholder="searchPlaceholder" :prefix-icon="Search" />
      <button v-if="useWorkbench && !selectedAnchorId" ref="filterTrigger" type="button" class="theme-filter-trigger"
        :aria-controls="filterId" :aria-expanded="filterOpen" @click="filterOpen = !filterOpen">
        {{ options.find(option => option.id === subcategory)?.label ?? copy('全部', 'All') }}
        <span class="sr-only">{{ copy(' · 分类筛选', ' · Category filter') }}</span>
      </button>
    </header>
    <aside :id="filterId" class="theme-catalog-directory" :class="{ 'is-filter-open': filterOpen }"
      :aria-label="copy('分类目录', 'Categories')">
      <component
        :is="variant === 'soft-relief' ? SoftReliefCatalogFilter : FlatGlassCatalogFilter"
        mode="flat"
        :model-value="subcategory"
        :items="options"
        :title="copy('分类目录', 'Categories')"
        :aria-label="copy('分类目录', 'Categories')"
        item-data-attr="data-subcat-id"
        @select="choose"
      />
    </aside>
    <div class="theme-catalog-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.theme-catalog-layout {
  display: grid;
  grid-template-columns: 244px minmax(0, 1fr);
  align-items: start;
  gap: 16px 28px;
}
.theme-catalog-toolbar { grid-column: 2; }
.has-workbench-toolbar > .theme-catalog-toolbar {
  --taxonomy-control-height: var(--uds-control-height-compact, 44px);
  position: sticky;
  top: var(--kit-sticky-top, 90px);
  z-index: 3;
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: 244px minmax(0, 1fr);
  align-items: center;
  gap: 10px 28px;
  padding: 10px 0;
  background: var(--bg, var(--fg-canvas, #171719));
  border-bottom: 1px solid var(--line, var(--fg-divider));
}
.is-flat-glass > .theme-catalog-toolbar { background: var(--fg-canvas); }
.has-workbench-toolbar .theme-catalog-search { grid-column: 2; inline-size: min(100%, 340px); min-inline-size: 0; }
.has-detail-selection > .theme-catalog-toolbar { column-gap: 20px; }
.taxonomy-toolbar-switch { min-inline-size: 0; }
.theme-catalog-directory {
  grid-column: 1;
  position: sticky;
  top: calc(var(--kit-sticky-top, 90px) + var(--taxonomy-toolbar-height) + 16px);
  min-width: 0;
  overflow: visible;
  padding: 4px 2px 12px;
}
.theme-catalog-directory h2 {
  margin: 0 0 10px;
  font-size: var(--uds-type-body-size, 16px);
  line-height: var(--uds-type-body-leading, 1.5);
  font-weight: 600;
}
.theme-category-list {
  display: grid;
  gap: 6px;
}
.theme-catalog-layout:not(.has-workbench-toolbar) > .theme-catalog-directory { grid-row: 1 / 3; }
.theme-catalog-content {
  grid-column: 2;
  min-width: 0;
  display: grid;
  gap: 20px;
}
.theme-catalog-search { --el-input-height: 44px; }
.theme-catalog-search :deep(.el-input__wrapper) { box-sizing: border-box; min-height: 44px; height: 44px; padding-block: 0; }
.theme-catalog-search :deep(.el-input__inner) { height: 42px; line-height: 42px; }
.has-workbench-toolbar .theme-catalog-search :deep(.el-input__wrapper) {
  min-height: var(--taxonomy-control-height);
}
.theme-catalog-layout:has([data-taxonomy-workbench]) {
  grid-template-columns: minmax(0, 1fr);
}
.theme-catalog-layout:has([data-taxonomy-workbench]) > .theme-catalog-directory { display: none; }
.theme-catalog-layout:has([data-taxonomy-workbench]) > .theme-catalog-content { grid-column: 1; }
@media (min-width: 961px) {
  .theme-catalog-layout {
    flex: 1;
    min-height: 0;
    grid-template-rows: auto minmax(0, 1fr);
    align-items: stretch;
    overflow: hidden;
  }
  .has-workbench-toolbar > .theme-catalog-toolbar {
    position: static;
    top: auto;
  }
  .theme-catalog-directory {
    position: static;
    top: auto;
    min-height: 0;
    max-height: 100%;
    overflow-y: auto;
    padding-bottom: 24px;
  }
  .theme-catalog-content {
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
}
@media (min-width: 961px) and (max-width: 1000px) {
  .has-detail-selection > .theme-catalog-toolbar { grid-template-columns: 180px minmax(0, 1fr); }
}
.theme-filter-trigger { display: none; }
@media (max-width: 960px) {
  .has-workbench-toolbar > .theme-catalog-toolbar { position: static; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
  .has-workbench-toolbar > .theme-catalog-directory:not(.is-filter-open) { display: none; }
  .theme-filter-trigger { display: inline-flex; align-items: center; min-height: 44px; padding-inline: 12px; border: 1px solid var(--line, var(--fg-divider)); border-radius: 8px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
  .theme-catalog-layout { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .taxonomy-toolbar-switch { grid-column: 1 / -1; }
  .has-workbench-toolbar .theme-catalog-search { grid-column: 1; }
  .theme-catalog-toolbar, .theme-catalog-content { grid-column: 1; }
  .theme-catalog-layout:not(.has-workbench-toolbar) > .theme-catalog-directory { grid-row: auto; }
  .theme-catalog-directory { position: relative; top: auto; }
  .theme-category-list { display: flex; flex-wrap: wrap; }
}
</style>
