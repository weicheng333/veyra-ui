<script setup lang="ts">
import { nextTick, onMounted, provide, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ThemeTaxonomySection from './ThemeTaxonomySection.vue'
import FoundationColors from './foundations/FoundationColors.vue'
import FoundationTypography from './foundations/FoundationTypography.vue'
import FoundationGeometry from './foundations/FoundationGeometry.vue'
import FoundationSurfaces from './foundations/FoundationSurfaces.vue'
import { foundationTokens } from '../data/flatGlassFoundations'
import { foundationShowcaseKey } from '../composables/useFoundationShowcase'
import type { ThemeManifest } from '../data/themeTaxonomy'
import type { ThemePalette } from '../composables/useThemeCanvas'

const props = withDefaults(defineProps<{
  manifest: ThemeManifest
  palette: ThemePalette
  search?: string
}>(), {
  search: '',
})

const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)
const root = ref<HTMLElement>()
const values = ref<Record<string, string>>({})

provide(foundationShowcaseKey, { copy, values, themeId: 'flat-glass' })

async function readValues() {
  await nextTick()
  if (!root.value) return
  const css = getComputedStyle(root.value)
  values.value = Object.fromEntries(foundationTokens.map(token => [token, css.getPropertyValue(token).trim()]))
}

onMounted(readValues)
watch([() => props.palette, locale, () => props.search], readValues, { flush: 'post' })
</script>

<template>
  <div ref="root" class="foundation-kit">
    <ThemeTaxonomySection
      :manifest="manifest"
      category="foundations"
      :search="search"
      lead-zh="VEYRUI 分类字典 基础规范二级分类拆解 Dark Minimal Glass 的全局设计规则与运行 Token；未单独建立标尺的二级分类（如视觉层级 z-index）自动省略。"
      lead-en="Dark Minimal Glass global rules and runtime tokens grouped strictly by official Foundations subcategories; empty subcategories are omitted automatically."
    >
      <template #asset-foundations.color="{ asset }"><FoundationColors :asset="asset" /></template>
      <template #asset-foundations.typography="{ asset }"><FoundationTypography :asset="asset" /></template>
      <template #asset-foundations.icon="{ asset }"><FoundationGeometry part="icon" :asset="asset" /></template>
      <template #asset-foundations.spacing="{ asset }"><FoundationGeometry part="spacing" :asset="asset" /></template>
      <template #asset-foundations.sizing="{ asset }"><FoundationGeometry part="sizing" :asset="asset" /></template>
      <template #asset-foundations.radius="{ asset }"><FoundationGeometry part="radius" :asset="asset" /></template>
      <template #asset-foundations.border="{ asset }"><FoundationSurfaces part="border" :asset="asset" /></template>
    </ThemeTaxonomySection>
  </div>
</template>

<style src="../styles/foundations.css"></style>
