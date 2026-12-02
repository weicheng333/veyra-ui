<script setup lang="ts">
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import AssetMetaBadges from '../AssetMetaBadges.vue'
import type { ThemeManifestAsset } from '../../data/themeTaxonomy'

defineProps<{
  id: string
  title: string
  description: string
  asset?: ThemeManifestAsset
}>()
</script>

<template>
  <MaterialShowcaseContainer
    as="section"
    presentation="demo"
    unframed
    :id="'foundation-' + id"
    class="fnd-section component-anchor"
    :data-asset-id="asset?.id"
    :aria-labelledby="'foundation-title-' + id"
    tabindex="-1"
  >
    <template #heading>
      <header class="fnd-header">
        <div class="fnd-header-row">
          <h4 :id="'foundation-title-' + id">{{ title }}</h4>
          <AssetMetaBadges v-if="asset" :asset="asset" />
        </div>

      </header>
    </template>
    <slot />
    <template #spec><p>{{ description }}</p><slot name="implementation" /></template>
    <template v-if="$slots.code" #code><slot name="code" /></template>
  </MaterialShowcaseContainer>
</template>

<style scoped>
.fnd-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.fnd-header-row h4 {
  margin: 0;
  font-size: 16px;
}
</style>
