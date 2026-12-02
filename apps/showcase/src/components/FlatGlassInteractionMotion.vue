<script setup lang="ts">
import { computed } from 'vue'
import { THEME_ALL_PRESETS } from '@veyra-ui/theme-flat-glass/capabilities'
import '@veyra-ui/theme-flat-glass/capabilities/css'
import flatCapManifest from '@veyra-ui/theme-flat-glass/capabilities/manifest'
import ThemeInteractionMotionSection from './capabilities/ThemeInteractionMotionSection.vue'
import type { ThemePalette } from '../composables/useThemeCanvas'
import type { ThemeManifest } from '../data/themeTaxonomy'

const props = withDefaults(defineProps<{
  manifest: ThemeManifest
  palette?: ThemePalette
  search?: string
}>(), {
  palette: 'smoked',
  search: '',
})

const paletteAccent = computed(() => {
  if (props.palette === 'rose') return { primary: '#e07a9a', secondary: '#f5b8cb' }
  if (props.palette === 'polar-lavender') return { primary: '#7b86c9', secondary: '#bcc5ee' }
  return { primary: '#f56a1c', secondary: '#fab18a' }
})
</script>

<template>
  <ThemeInteractionMotionSection
    :manifest="manifest"
    theme-id="flat-glass"
    :theme-variant="palette"
    surface-variant="flat-glass"
    :search="search"
    :direct-capability-ids="flatCapManifest.directCapabilities"
    :all-presets="THEME_ALL_PRESETS"
    :primary-color-override="paletteAccent.primary"
    :secondary-color-override="paletteAccent.secondary"
  />
</template>
