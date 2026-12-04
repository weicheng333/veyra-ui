<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Search } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import EffectPreviewCard from './EffectPreviewCard.vue'
import { INTERACTION_SUBCATEGORIES } from '../../data/themeTaxonomy'
import {
  SHARED_CAPABILITIES,
  applyColorOverrideToParams,
  getDefaultParams,
} from '../../data/sharedCapabilities'
import { useSiteTheme } from '../../composables/useSiteTheme'

const props = defineProps<{
  selectedSubcategory: string
}>()

const emit = defineEmits<{
  'update:selectedSubcategory': [subcategoryId: string]
  openCapability: [capabilityId: string]
}>()

const { locale } = useI18n()
const { siteThemeMode } = useSiteTheme()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (lang.value === 'zh' ? zh : en)

const search = ref('')
const selectedCarrier = ref<string>('all')

const carrierOptions = computed(() => {
  const map: Record<string, [string, string]> = {
    Background: ['背景画布', 'Background'],
    Button: ['按钮', 'Button'],
    Card: ['卡片', 'Card'],
    Navigation: ['导航', 'Navigation'],
    List: ['列表', 'List'],
    ScrollBox: ['滚动容器', 'Scroll'],
    Text: ['文字', 'Text'],
    Icon: ['图标', 'Icon'],
  }
  const present = new Set<string>()
  for (const cap of SHARED_CAPABILITIES) {
    for (const c of cap.applicableCarriers) present.add(c)
  }
  return [
    { value: 'all', label: copy('全部场景', 'All') },
    ...Object.entries(map)
      .filter(([key]) => present.has(key))
      .map(([value, [zh, en]]) => ({ value, label: copy(zh, en) })),
  ]
})

const subcategoryCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const sub of INTERACTION_SUBCATEGORIES) counts.set(sub.id, 0)
  for (const cap of SHARED_CAPABILITIES) {
    counts.set(cap.subcategoryId, (counts.get(cap.subcategoryId) ?? 0) + 1)
  }
  return counts
})

const filteredCapabilities = computed(() => {
  const term = search.value.trim().toLowerCase()
  return SHARED_CAPABILITIES.filter(cap => {
    if (props.selectedSubcategory !== 'all' && cap.subcategoryId !== props.selectedSubcategory) return false
    if (selectedCarrier.value !== 'all' && !cap.applicableCarriers.includes(selectedCarrier.value)) return false
    if (!term) return true
    return [
      cap.id,
      cap.name.zh,
      cap.name.en,
      cap.subcategory.zh,
      cap.subcategory.en,
      cap.description.zh,
      cap.description.en,
      cap.scenarios?.zh ?? '',
      cap.scenarios?.en ?? '',
      cap.motionModel,
      ...cap.triggers,
      ...cap.applicableCarriers,
    ].some(text => text.toLowerCase().includes(term))
  })
})
</script>

<template>
  <div class="ef-library" data-studio-module="library">
    <!-- Authentic Margin .portal-filters Glowing Category Sidebar -->
    <aside class="portal-filters ef-sidebar" :aria-label="copy(`${INTERACTION_SUBCATEGORIES.length} 个交互与动效分类目录`, `${INTERACTION_SUBCATEGORIES.length} Interaction & Motion subcategories`)">
      <div class="portal-filter-group">
        <h3>{{ copy(`分类目录 (${INTERACTION_SUBCATEGORIES.length})`, `Categories (${INTERACTION_SUBCATEGORIES.length})`) }}</h3>
        <div class="category-filters">
          <button
            type="button"
            class="filter"
            :class="{ active: selectedSubcategory === 'all' }"
            data-subcat-id="all"
            @click="emit('update:selectedSubcategory', 'all')"
          >
            {{ copy('全部共享能力', 'All Effects') }}
            <span>{{ SHARED_CAPABILITIES.length }}</span>
          </button>
          <button
            v-for="sub in INTERACTION_SUBCATEGORIES"
            :key="sub.id"
            type="button"
            class="filter"
            :class="{ active: selectedSubcategory === sub.id }"
            :data-subcat-id="sub.id"
            @click="emit('update:selectedSubcategory', sub.id)"
          >
            {{ sub.name[lang] }}
            <span>{{ subcategoryCounts.get(sub.id) ?? 0 }}</span>
          </button>
        </div>
      </div>
    </aside>

    <section class="ef-catalog">
      <header class="ef-toolbar">
        <div class="ef-search-row">
          <label class="input-search ef-search-well">
            <VIcon :size="19" aria-hidden="true"><Search /></VIcon>
            <input
              v-model="search"
              type="search"
              :aria-label="copy('搜索能力名称、场景或特性', 'Search effects')"
              :placeholder="copy('搜索动效名称、适用载体或触发方式…', 'Search effects, carriers, triggers...')"
            />
          </label>
          <span class="ef-counter" role="status">
            {{ filteredCapabilities.length }} / {{ SHARED_CAPABILITIES.length }}
          </span>
        </div>

        <!-- Authentic Margin Segmented Carrier Filter -->
        <div class="billing-toggle ef-scenarios" role="group" :aria-label="copy('按应用场景筛选', 'Filter by scenario')">
          <button
            v-for="opt in carrierOptions"
            :key="opt.value"
            type="button"
            :class="{ active: selectedCarrier === opt.value }"
            @click="selectedCarrier = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </header>

      <div v-if="filteredCapabilities.length" class="ef-grid">
        <EffectPreviewCard
          v-for="cap in filteredCapabilities"
          :key="cap.id"
          :capability="cap"
          :preset-params="siteThemeMode === 'dark' ? applyColorOverrideToParams(cap, getDefaultParams(cap), '#6c78ff', '#c5ccff') : undefined"
          @open="id => emit('openCapability', id)"
        />
      </div>
      <div v-else class="empty-state ef-empty">
        <p>{{ copy('没有匹配的共享能力，请调整关键词或切换场景筛选。', 'No matching effects. Try clearing search or scenario filters.') }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ef-library {
  display: grid;
  grid-template-columns: 244px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.ef-sidebar {
  position: sticky;
  top: calc(var(--shell-topbar-h, 72px) + 18px);
  overflow: visible;
  padding: 4px 2px 12px;
}

.ef-catalog {
  min-width: 0;
  display: grid;
  gap: 20px;
}

.ef-toolbar {
  display: grid;
  gap: 12px;
}

.ef-search-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
}

.ef-search-well {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 5px 15px;
}

.ef-search-well input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  font-size: 14px;
  color: var(--fg);
}

.ef-counter {
  font-family: 'DM Mono', monospace;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--muted);
}

.ef-scenarios {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px !important;
  border-radius: 14px !important;
  width: fit-content;
}

.ef-scenarios button {
  border: 0;
  background: transparent;
  padding: 6px 13px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 550;
  cursor: pointer;
}

.ef-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.ef-empty {
  padding: 36px 24px;
  text-align: center;
  color: var(--muted);
}

@media (max-width: 960px) {
  .ef-library { grid-template-columns: 1fr; }
  .ef-sidebar { position: static; max-height: none; }
}
</style>
