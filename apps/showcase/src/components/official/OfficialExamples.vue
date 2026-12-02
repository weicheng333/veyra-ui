<script setup lang="ts">
import { computed, ref, shallowRef, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import ShowcaseExample from '../ShowcaseExample.vue'
import CodeBlock from '../CodeBlock.vue'
import manifest from './manifest.json'
import { ensureVeyraDirectives } from '../../composables/useVeyraDirectives'
import type { ThemeManifestAsset } from '../../data/themeTaxonomy'

ensureVeyraDirectives()

const props = withDefaults(defineProps<{
  asset: ThemeManifestAsset
  theme: 'flat-glass' | 'soft-relief'
  hasFeatured?: boolean
}>(), { hasFeatured: false })

const { locale } = useI18n()
const isZh = computed(() => locale.value.startsWith('zh'))
const copy = (zh: string, en: string) => (isZh.value ? zh : en)

const loaders = import.meta.glob('./generated/**/*.vue', { import: 'default' }) as Record<string, () => Promise<Component>>
const resolvedViews = shallowRef<Record<string, Component>>({})
const batchLoading = ref(false)
const sources = ref<Record<string, string>>({})
const pendingSources = new Set<string>()
const sourceLoaders = import.meta.glob('./generated/**/*.vue', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

const componentCases = computed(() =>
  manifest.cases.filter(item => item.component === props.asset.catalogEntryId),
)

let loadEpoch = 0
watch(
  [() => props.asset.catalogEntryId, () => props.theme],
  async () => {
    const epoch = ++loadEpoch
    const entries = componentCases.value
    const pending = entries.filter(item => {
      const key = `./generated/${props.theme}/${item.example}.vue`
      return !resolvedViews.value[key] && Boolean(loaders[key])
    })
    if (pending.length === 0) {
      batchLoading.value = false
      return
    }
    batchLoading.value = true
    const loaded = await Promise.all(
      pending.map(async item => {
        const key = `./generated/${props.theme}/${item.example}.vue`
        const comp = await loaders[key]()
        return [key, comp] as const
      }),
    )
    resolvedViews.value = { ...resolvedViews.value, ...Object.fromEntries(loaded) }
    if (epoch === loadEpoch) {
      batchLoading.value = false
    }
  },
  { immediate: true },
)

async function ensureSource(example: string) {
  const key = `./generated/${props.theme}/${example}.vue`
  if (sources.value[key] !== undefined || pendingSources.has(key) || !sourceLoaders[key]) return
  pendingSources.add(key)
  try {
    const code = await sourceLoaders[key]()
    sources.value = { ...sources.value, [key]: code }
  } finally {
    pendingSources.delete(key)
  }
}

const cases = computed(() => componentCases.value.map(item => {
  const key = `./generated/${props.theme}/${item.example}.vue`
  return {
    ...item,
    anchor: 'official-' + item.example.replace('/', '-'),
    view: resolvedViews.value[key],
    sourceCode: sources.value[key] ?? '',
  }
}))

function scrollToCase(anchor: string) {
  document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <MaterialShowcaseContainer
    :id="hasFeatured ? `${asset.anchorId}-official` : asset.anchorId"
    :class="{ 'official-after-featured': hasFeatured }"
    :data-asset-id="hasFeatured ? undefined : asset.id"
    :detail-asset="hasFeatured ? undefined : asset"
  >
    <template v-if="hasFeatured" #heading>
      <div class="official-section-head">
        <h4>{{ copy(`Element Plus ${manifest.version} 官方完整案例`, `Element Plus ${manifest.version} Official Examples`) }}</h4>
        <span class="official-count-pill">{{ copy(`${cases.length} 个场景`, `${cases.length} examples`) }}</span>
      </div>
    </template>

    <div class="official-examples">
      <nav
        v-if="cases.length >= 4"
        class="official-index"
        :aria-label="copy('官方案例快速跳转', 'Official example jump links')"
      >
        <span class="official-index-label">{{ copy(`共 ${cases.length} 例`, `${cases.length} cases`) }}</span>
        <button
          v-for="item in cases"
          :key="item.example"
          type="button"
          class="official-index-pill"
          @click="scrollToCase(item.anchor)"
        >
          {{ item.title[isZh ? 0 : 1] }}
        </button>
      </nav>

      <div v-if="batchLoading" class="official-batch-placeholder" role="status" :aria-label="copy('正在加载示例', 'Loading examples')">
        <div class="official-placeholder-card" />
        <div class="official-placeholder-card" />
      </div>

      <template v-else>
        <ShowcaseExample
          v-for="item in cases"
          :id="item.anchor"
          :key="theme + item.example"
          :title="item.title[isZh ? 0 : 1]"
          @prefetch="ensureSource(item.example)"
          @toggle="open => open && ensureSource(item.example)"
        >
          <div
            class="official-preview"
            :class="['official-preview--' + item.component, { 'is-soft-relief-input': theme === 'soft-relief' && item.component === 'input' }]"
          >
            <component :is="item.view" />
          </div>
          <template #source><CodeBlock :code="item.sourceCode || copy('正在加载示例代码…', 'Loading source code…')" /></template>
        </ShowcaseExample>
      </template>
    </div>
  </MaterialShowcaseContainer>
</template>

<style scoped>
/* Layout & structural rhythm only. Component surface paint comes from the installed theme package. */
.official-after-featured { margin-block-start: 28px; }
.official-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}
.official-section-head h4 { margin: 0; font-size: 16px; font-weight: 600; }
.official-count-pill {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--line, rgba(128, 128, 140, 0.25));
  font-size: 12px;
  color: var(--muted, currentColor);
  font-variant-numeric: tabular-nums;
}
.official-examples { display: grid; gap: 22px; min-inline-size: 0; }
.official-batch-placeholder { display: grid; gap: 22px; }
.official-placeholder-card {
  min-block-size: 136px;
  border-radius: 12px;
  border: 1px solid var(--line, var(--fg-divider, rgba(128, 128, 140, 0.2)));
  background: var(--soft, rgba(128, 128, 140, 0.06));
}
.official-examples > * { scroll-margin-block-start: calc(var(--kit-sticky-top, 90px) + 76px); }
.official-index {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--line, rgba(128, 128, 140, 0.2));
  background: var(--soft, transparent);
  min-inline-size: 0;
}
.official-index-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--muted, currentColor);
  margin-inline-end: 4px;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}
.official-index-pill {
  border: 1px solid var(--line, rgba(128, 128, 140, 0.22));
  background: transparent;
  color: inherit;
  border-radius: 999px;
  padding: 6px 12px;
  min-block-size: 32px;
  font: inherit;
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
}
.official-index-pill:hover,
.official-index-pill:focus-visible {
  border-color: var(--accent, var(--el-color-primary));
  color: var(--accent, var(--el-color-primary));
  outline: none;
}
.official-preview { box-sizing: border-box; min-inline-size: 0; padding: 24px; max-inline-size: 100%; }
.official-preview--divider { max-inline-size: 48rem; line-height: 1.7; }
.official-preview--table,
.official-preview--virtualized-table,
.official-preview--transfer,
.official-preview--calendar,
.official-preview--layout-container,
.official-preview--layout,
.official-preview--steps,
.official-preview--descriptions,
.official-preview--breadcrumb,
.official-preview--timeline,
.official-preview--anchor,
.official-preview--date-picker,
.official-preview--datetime-picker,
.official-preview--menu,
.official-preview--tabs,
.official-preview--pagination,
.official-preview--form,
.official-preview--carousel { overflow-x: auto; }
/* Soft Relief inputs mount a 44px outer caret-light canvas; match LumenSearch stage breathing room. */
.official-preview--input.is-soft-relief-input {
  padding: 36px 44px;
  overflow: clip;
}
@media (max-width: 480px) {
  .official-preview--input.is-soft-relief-input { padding: 32px 16px; }
}
@media (max-width: 640px) {
  .official-index {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: thin;
    padding: 8px 10px;
  }
  .official-index-pill {
    white-space: nowrap;
    flex-shrink: 0;
    min-block-size: 36px;
  }
}
@media (max-width: 480px) {
  .official-examples { gap: 18px; }
  .official-preview { padding: 18px 14px; }
}
</style>
