<script setup lang="ts">
import { nextTick, onMounted, provide, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import FoundationColors from './foundations/FoundationColors.vue'
import FoundationTypography from './foundations/FoundationTypography.vue'
import FoundationGeometry from './foundations/FoundationGeometry.vue'
import FoundationSurfaces from './foundations/FoundationSurfaces.vue'
import FoundationBehavior from './foundations/FoundationBehavior.vue'
import { foundationTokens } from '../data/flatGlassFoundations'
import { foundationShowcaseKey } from '../composables/useFoundationShowcase'
import type { ThemePalette } from '../composables/useThemeCanvas'

const props = defineProps<{ palette: ThemePalette }>()
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en
const root = ref<HTMLElement>()
const values = ref<Record<string, string>>({})

provide(foundationShowcaseKey, { copy, values })

async function readValues() {
  await nextTick()
  if (!root.value) return
  const css = getComputedStyle(root.value)
  values.value = Object.fromEntries(foundationTokens.map(token => [token, css.getPropertyValue(token).trim()]))
}

onMounted(readValues)
watch([() => props.palette, locale], readValues, { flush: 'post' })
</script>

<template>
  <section ref="root" class="foundation-kit" aria-labelledby="foundations-title">
    <header class="fnd-intro">
      <h2 id="foundations-title">Foundations</h2>
      <p>{{ copy('Dark Minimal Glass 的基础物料、组件用法与实现参数。', 'The material, component and implementation basics of Dark Minimal Glass.') }}</p>
    </header>
    <FoundationColors />
    <FoundationTypography />
    <FoundationGeometry />
    <FoundationSurfaces />
    <FoundationBehavior />
  </section>
</template>

<style src="../styles/foundations.css"></style>
