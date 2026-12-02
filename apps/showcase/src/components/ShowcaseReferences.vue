<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import flatManifestJson from '@veyra-ui/theme-flat-glass/manifest'
import type { ThemeManifest } from '../data/themeTaxonomy'

defineProps<{
  foundations?: string[]
  materials?: string[]
  interactionMotion?: string[]
  components?: string[]
}>()

const { locale } = useI18n()
const route = useRoute()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const manifest = flatManifestJson as ThemeManifest

const FOUNDATION_ALIASES: Record<string, string> = {
  colors: 'color',
  icons: 'icon',
  borders: 'border',
}

const MATERIAL_ALIASES: Record<string, string> = {
  surface: 'materials.glass.v5-surface',
  glass: 'materials.glass.v5-surface',
  flat: 'materials.flat.quiet-surface',
  gradient: 'materials.gradient.accent-and-canvas',
}

const INTERACTION_ALIASES: Record<string, string> = {
  scan: 'interaction-motion.lighting.scan-light',
  laser: 'interaction-motion.lighting.laser-glow',
  magnetic: 'interaction-motion.physics.magnetic',
  'pointer-glow': 'interaction-motion.lighting.pointer-glow',
}

function findFoundation(key: string) {
  const sub = FOUNDATION_ALIASES[key] ?? key
  return manifest.assets.find(a => a.category === 'foundations' && a.subcategoryId === sub)
}

function findMaterial(key: string) {
  const id = MATERIAL_ALIASES[key] ?? key
  return manifest.assets.find(a => a.category === 'materials' && (a.id === id || a.subcategoryId === key))
}

function findInteraction(key: string) {
  const id = INTERACTION_ALIASES[key] ?? key
  return manifest.assets.find(a => a.category === 'interaction-motion' && (a.id === id || a.anchorId === `component-${key}`))
}

function findComponent(key: string) {
  return manifest.assets.find(a => a.category === 'components' && (a.anchorId === `component-${key}` || a.id === key))
}
</script>

<template>
  <ul class="kit-reference-list">
    <li v-for="id in foundations" :key="'foundation-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'foundations' }, hash: '#' + (findFoundation(id)?.anchorId ?? ('foundation-' + id)) }">
        {{ findFoundation(id)?.name[lang] ?? id }}
      </RouterLink>
    </li>
    <li v-for="id in materials" :key="'material-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'materials' }, hash: '#' + (findMaterial(id)?.anchorId ?? ('component-' + id)) }">
        {{ findMaterial(id)?.name[lang] ?? id }}
      </RouterLink>
    </li>
    <li v-for="id in interactionMotion" :key="'interaction-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'interaction-motion' }, hash: '#' + (findInteraction(id)?.anchorId ?? ('component-' + id)) }">
        {{ findInteraction(id)?.name[lang] ?? id }}
      </RouterLink>
    </li>
    <li v-for="id in components" :key="'component-' + id">
      <RouterLink :to="{ query: { ...route.query, section: 'components' }, hash: '#' + (findComponent(id)?.anchorId ?? ('component-' + id)) }">
        {{ findComponent(id)?.name[lang] ?? id }}
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.kit-reference-list { display: flex; flex-wrap: wrap; gap: var(--fg-space-2) var(--fg-space-4); list-style: none; padding: 0; margin: 0; }
.kit-reference-list a { text-decoration: underline; text-underline-offset: 0.2em; }
</style>
