<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  DESIGN_SOURCE_LABELS,
  IMPLEMENTATION_SOURCE_LABELS,
  type ThemeManifestAsset,
} from '../data/themeTaxonomy'

const props = defineProps<{
  asset: ThemeManifestAsset
}>()

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const designLabel = computed(() => DESIGN_SOURCE_LABELS[props.asset.designSource][lang.value])
const implLabel = computed(() => IMPLEMENTATION_SOURCE_LABELS[props.asset.implementationSource][lang.value])
</script>

<template>
  <div class="asset-meta-badges">
    <span class="meta-chip" data-badge-kind="subcategory">{{ asset.subcategory[lang] }}</span>
    <span class="meta-chip is-accent" data-badge-kind="design-source">{{ designLabel }}</span>
    <span class="meta-chip" data-badge-kind="impl-source">{{ implLabel }}</span>
  </div>
</template>

<style scoped>
.asset-meta-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.meta-chip {
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.4;
  padding: 3px 9px;
  border-radius: 8px;
  color: var(--muted, var(--fg-text-secondary, var(--lg-text-secondary, #9999a2)));
  background: color-mix(in srgb, var(--fg, var(--fg-text-primary, #e7e7e9)) 7%, transparent);
}
.meta-chip.is-accent {
  color: var(--accent, var(--fg-accent-light-5, var(--lg-accent-primary, #fab18a)));
  background: color-mix(in srgb, var(--accent, var(--fg-accent-primary, #f56a1c)) 13%, transparent);
}
</style>
