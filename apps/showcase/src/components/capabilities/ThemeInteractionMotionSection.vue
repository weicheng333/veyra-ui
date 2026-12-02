<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useTaxonomySelection } from '../../composables/useTaxonomySelection'
import EffectPreviewCard from './EffectPreviewCard.vue'
import { INTERACTION_SUBCATEGORIES, type ThemeManifest } from '../../data/themeTaxonomy'
import {
  SHARED_CAPABILITIES,
  applyColorOverrideToParams,
  getDefaultParams,
  type SharedCapabilityRecord,
} from '../../data/sharedCapabilities'

const props = withDefaults(defineProps<{
  manifest: ThemeManifest
  themeId: 'soft-relief' | 'flat-glass'
  themeVariant: string
  surfaceVariant: 'soft-relief' | 'flat-glass'
  directCapabilityIds: readonly string[]
  allPresets: Record<string, Record<string, unknown>>
  primaryColorOverride?: string
  secondaryColorOverride?: string
  search?: string
  leadZh?: string
  leadEn?: string
}>(), {
  primaryColorOverride: undefined,
  secondaryColorOverride: undefined,
  search: '',
  leadZh: '',
  leadEn: '',
})

const router = useRouter()
const { subcategory } = useTaxonomySelection()
const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (lang.value === 'zh' ? zh : en)

const filterMode = ref<'all' | 'featured'>('all')
const featuredSet = computed(() => new Set(
  props.directCapabilityIds.filter(id => id !== 'interaction-motion.behavior.pointer-track'),
))

const adaptedCapabilities = computed(() =>
  SHARED_CAPABILITIES.filter(cap => Boolean(props.allPresets[cap.id])),
)

const visibleGroups = computed(() => {
  const q = props.search.trim().toLowerCase()
  return INTERACTION_SUBCATEGORIES
    .filter(sub => subcategory.value === 'all' || sub.id === subcategory.value)
    .map(sub => {
      const items = adaptedCapabilities.value.filter(cap => {
        if (cap.subcategoryId !== sub.id) return false
        if (filterMode.value === 'featured' && !featuredSet.value.has(cap.id)) return false
        if (q) {
          const hit = [cap.name.zh, cap.name.en, cap.description.zh, cap.description.en, cap.id, sub.name.zh, sub.name.en, ...cap.triggers, ...cap.applicableCarriers]
            .some(t => t.toLowerCase().includes(q))
          if (!hit) return false
        }
        return true
      })
      return { subcategory: sub, items }
    })
    .filter(group => group.items.length > 0)
})

function resolvePresetForCard(cap: SharedCapabilityRecord): Record<string, unknown> {
  const base = {
    ...getDefaultParams(cap),
    ...(props.allPresets[cap.id] ?? {}),
  }
  return applyColorOverrideToParams(cap, base, props.primaryColorOverride, props.secondaryColorOverride)
}

const visibleCapabilities = computed(() => visibleGroups.value.flatMap(group => group.items))
function openInWorkbench(capability: string) {
  router.push({
    name: 'interaction-motion',
    query: { tab: 'studio', capability, theme: props.themeId, variant: props.themeVariant },
  })
}
</script>

<template>
  <section class="theme-im-gallery" :class="`is-${surfaceVariant}`" data-theme-motion-grid>
    <header class="theme-im-bar">
      <p class="theme-im-lead">
        {{
          copy(
            leadZh || '悬停卡片即可在本主题材质与配色预设下实时预览动效，点击可进入工作台深度调参或一键复制代码。',
            leadEn || 'Hover any card to run the effect live with this theme’s preset; click to fine-tune in Motion Studio or copy code.',
          )
        }}
      </p>

      <div
        class="theme-im-filter"
        :class="surfaceVariant === 'flat-glass' ? 'is-fg-filter' : 'billing-toggle'"
        role="group"
        :aria-label="copy('动效预设范围', 'Preset filter')"
      >
        <button
          type="button"
          :class="{ active: filterMode === 'all' }"
          @click="filterMode = 'all'"
        >
          {{ copy(`全部适配 (${adaptedCapabilities.length})`, `All Adapted (${adaptedCapabilities.length})`) }}
        </button>
        <button
          type="button"
          :class="{ active: filterMode === 'featured' }"
          @click="filterMode = 'featured'"
        >
          {{ copy(`核心推荐 (${featuredSet.size})`, `Featured (${featuredSet.size})`) }}
        </button>
      </div>
    </header>

    <p v-if="!visibleCapabilities.length" class="theme-im-lead" role="status">
      {{ copy('当前筛选条件下未找到匹配动效。', 'No matching effects.') }}
    </p>
    <div v-else class="theme-im-grid">
        <EffectPreviewCard
          v-for="cap in visibleCapabilities"
          :key="cap.id"
          :id="cap.id.replace(/\./g, '-')"
          :capability="cap"
          :preset-params="resolvePresetForCard(cap)"
          :surface-variant="surfaceVariant"
          :featured="featuredSet.has(cap.id)"
          show-copy-code
          @open="openInWorkbench"
        />
    </div>
  </section>
</template>

<style scoped>
.theme-im-gallery {
  --tim-fg: var(--fg, var(--fg-text-primary, #e7e7e9));
  --tim-muted: var(--muted, var(--fg-text-secondary, #9999a2));
  --tim-line: var(--line, var(--fg-divider, rgba(255, 255, 255, 0.08)));
  display: grid;
  gap: 30px;
}

.theme-im-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--tim-line);
}

.theme-im-lead {
  margin: 0;
  max-width: 62ch;
  font-size: 14px;
  line-height: 1.65;
  color: var(--tim-muted);
}

.theme-im-filter {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.theme-im-filter button {
  padding: 6px 14px;
  font-size: 12.5px;
  font-weight: 600;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.theme-im-filter.is-fg-filter {
  padding: 4px;
  border-radius: 999px;
  background: var(--fg-surface-deep, #151518);
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.09));
}

.theme-im-filter.is-fg-filter button {
  border-radius: 999px;
  color: var(--fg-text-secondary, #9999a2);
}

.theme-im-filter.is-fg-filter button.active {
  color: var(--fg-text-primary, #e7e7e9);
  background: var(--fg-glass-background);
  box-shadow: var(--fg-shadow-v5);
}

.theme-im-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 272px), 1fr));
  gap: 18px;
}
</style>
