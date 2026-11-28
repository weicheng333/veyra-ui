<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { foundationModules } from '../data/flatGlassFoundations'
import catalog from '../data/flatGlassShowcase.json'

defineProps<{
  foundations?: string[]
  materials?: string[]
  interactionMotion?: string[]
  components?: string[]
}>()
const { locale } = useI18n()
const route = useRoute()
const materialNames: Record<string, [string, string]> = {
  surface: ['V5 Glass 与表面层级', 'V5 Glass & surface hierarchy'],
  metallic: ['金属高光', 'Metallic Highlight'],
}
const interactionNames: Record<string, [string, string]> = {
  scan: ['扫描光', 'Scan Light'],
  laser: ['激光高光', 'Laser Glow'],
  magnetic: ['磁吸动效', 'Magnetic Pull'],
  'pointer-glow': ['指针跟随流光', 'Pointer Glow'],
}
</script>

<template>
  <ul class="kit-reference-list">
    <li v-for="id in foundations" :key="'foundation-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'foundations' }, hash: '#foundation-' + id }">
        {{ foundationModules.find(([key]) => key === id)?.[locale === 'zh-CN' ? 1 : 2] ?? id }}
      </RouterLink>
    </li>
    <li v-for="id in materials" :key="'material-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'materials' }, hash: '#component-' + id }">
        {{ materialNames[id]?.[locale === 'zh-CN' ? 0 : 1] ?? id }}
      </RouterLink>
    </li>
    <li v-for="id in interactionMotion" :key="'interaction-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'interaction-motion' }, hash: '#component-' + id }">
        {{ interactionNames[id]?.[locale === 'zh-CN' ? 0 : 1] ?? id }}
      </RouterLink>
    </li>
    <li v-for="id in components" :key="'component-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'components' }, hash: '#component-' + id }">
        {{ catalog.find(entry => entry.id === id)?.name ?? id }}
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.kit-reference-list { display: flex; flex-wrap: wrap; gap: var(--fg-space-2) var(--fg-space-4); list-style: none; padding: 0; margin: 0; }
.kit-reference-list a { text-decoration: underline; text-underline-offset: 0.2em; }
</style>
