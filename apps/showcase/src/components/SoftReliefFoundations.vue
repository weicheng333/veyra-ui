<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ThemeTaxonomySection from './ThemeTaxonomySection.vue'
import FoundationColors from './foundations/FoundationColors.vue'
import FoundationTypography from './foundations/FoundationTypography.vue'
import FoundationGeometry from './foundations/FoundationGeometry.vue'
import FoundationSurfaces from './foundations/FoundationSurfaces.vue'
import { softReliefColorGroups, softReliefFoundationTokens } from '../data/flatGlassFoundations'
import { foundationShowcaseKey } from '../composables/useFoundationShowcase'
import type { ThemeManifest } from '../data/themeTaxonomy'

const props = defineProps<{ manifest: ThemeManifest; search: string; mode: 'light' | 'dark' }>()
const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)
const root = ref<HTMLElement>()
const values = ref<Record<string, string>>({})
const colorTokenSet = new Set<string>(softReliefColorGroups.flatMap(g => g.colors.map(([token]) => token)))
let settleTimer: number | undefined

provide(foundationShowcaseKey, { copy, values, themeId: 'soft-relief' })

async function readValues() {
  await nextTick()
  const host = root.value
  if (!host) return
  const css = getComputedStyle(host)
  const probe = document.createElement('span')
  probe.hidden = true
  host.appendChild(probe)
  try {
    values.value = Object.fromEntries(softReliefFoundationTokens.map(token => {
      if (colorTokenSet.has(token)) {
        probe.style.color = `var(${token})`
        const resolved = getComputedStyle(probe).color.trim()
        if (resolved) return [token, resolved]
      }
      return [token, css.getPropertyValue(token).trim()]
    }))
  } finally {
    probe.remove()
  }
}

onMounted(readValues)
watch(() => props.mode, () => {
  void readValues()
  window.clearTimeout(settleTimer)
  settleTimer = window.setTimeout(() => { void readValues() }, 520)
}, { flush: 'post' })
watch([locale, () => props.search], readValues, { flush: 'post' })
onBeforeUnmount(() => window.clearTimeout(settleTimer))
</script>

<template>
  <div ref="root" class="foundation-kit sr-foundation-kit" data-lk-off>
    <ThemeTaxonomySection
      :manifest="manifest"
      :search="search"
      category="foundations"
      surface-variant="soft-relief"
      lead-zh="VEYRUI 分类字典 基础规范二级分类拆解 Soft Relief 柔感浮雕的全局设计规则与运行 Token；未单独建立标尺的二级分类（如视觉层级）自动省略。"
      lead-en="Soft Relief global rules and live tokens grouped strictly by official Foundations subcategories; empty subcategories are omitted automatically."
    >
      <template #asset-foundations.color="{ asset }"><FoundationColors :asset="asset" /></template>
      <template #asset-foundations.typography="{ asset }"><FoundationTypography :asset="asset" /></template>
      <template #asset-foundations.icons="{ asset }"><FoundationGeometry part="icon" :asset="asset" /></template>
      <template #asset-foundations.spacing="{ asset }"><FoundationGeometry part="spacing" :asset="asset" /></template>
      <template #asset-foundations.sizing="{ asset }"><FoundationGeometry part="sizing" :asset="asset" /></template>
      <template #asset-foundations.radius="{ asset }"><FoundationGeometry part="radius" :asset="asset" /></template>
      <template #asset-foundations.border="{ asset }"><FoundationSurfaces part="border" :asset="asset" /></template>
    </ThemeTaxonomySection>
  </div>
</template>

<style src="../styles/foundations.css"></style>
<style scoped>
.sr-foundation-kit {
  --fg-canvas: var(--bg);
  --fg-text-primary: var(--fg);
  --fg-text-regular: var(--fg);
  --fg-text-secondary: var(--muted);
  --fg-text-muted: var(--muted);
  --fg-divider: var(--line);
  --fg-border-soft: var(--line);
  --fg-border-strong: var(--strong-line);
  --fg-surface-base: var(--lk-panel);
  --fg-surface-deep: var(--lk-panel);
  --fg-surface-border: var(--line);
  --fg-surface-tint-start: var(--surface);
  --fg-fill-light: var(--soft);
  --fg-accent-primary: var(--accent);
  --fg-focus-light: var(--lk-edge);
  --fg-focus-soft: 0 0 0 2px var(--lk-edge);
  --fg-space-1: var(--uds-space-1);
  --fg-space-2: var(--uds-space-2);
  --fg-space-3: var(--uds-space-3);
  --fg-space-4: var(--uds-space-4);
  --fg-space-5: var(--uds-space-5);
  --fg-space-6: var(--uds-space-6);
  --fg-space-8: var(--uds-space-8);
  --fg-space-10: var(--sr-space-10);
  --sr-space-10: 48px;
  --fg-flow-gap: var(--uds-space-3);
  --fg-stack-gap: var(--uds-space-3);
  --fg-radius-compact: var(--el-border-radius-small, 10px);
  --fg-radius-standard: var(--el-border-radius-base, 13px);
  --sr-radius-compact: var(--el-border-radius-small, 11px);
  --sr-radius-standard: var(--el-border-radius-base, 13px);
  --sr-radius-card: 22px;
  --sr-radius-panel: 24px;
  --sr-radius-pill: var(--el-border-radius-round, 999px);
  font-family: var(--sans);
}
</style>
