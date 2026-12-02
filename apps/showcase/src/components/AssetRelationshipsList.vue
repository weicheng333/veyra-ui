<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  RELATIONSHIP_TYPE_LABELS,
  getCategoryLabel,
  type ResolvedAssetRelationship,
} from '../data/themeTaxonomy'

defineProps<{
  relations: readonly ResolvedAssetRelationship[]
}>()

const { locale } = useI18n()
const route = useRoute()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

function relationLabel(type: string): string {
  return RELATIONSHIP_TYPE_LABELS[type]?.[lang.value] ?? type
}
</script>

<template>
  <div v-if="relations.length" class="asset-relations" :aria-label="copy('物料设计关系', 'Asset relationships')">
    <strong class="asset-relations-title">{{ copy('设计关系', 'Relationships') }}</strong>
    <ul class="asset-relations-list">
      <li v-for="rel in relations" :key="rel.id" class="asset-relation-item" :class="{ 'is-risk': rel.applicability === 'RISK' }">
        <span class="asset-rel-type">{{ rel.direction === 'incoming' ? '← ' : '→ ' }}{{ relationLabel(rel.type) }}</span>
        <RouterLink
          class="asset-rel-target"
          :to="{ query: { ...route.query, section: rel.targetAsset.category }, hash: '#' + rel.targetAsset.anchorId }"
        >
          {{ rel.targetAsset.name[lang] }}
          <small>({{ getCategoryLabel(rel.targetAsset.category, locale) }} / {{ rel.targetAsset.subcategory[lang] }})</small>
        </RouterLink>
        <span class="asset-rel-note">{{ rel.note }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.asset-relations {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--fg-divider, var(--lg-border-subtle, rgba(255, 255, 255, 0.1)));
  display: grid;
  gap: 8px;
}
.asset-relations-title {
  font-size: 12px;
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.asset-relations-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
}
.asset-relation-item {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
  font-size: 12.5px;
  line-height: 1.5;
}
.asset-rel-type {
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11px;
  border: 1px solid var(--fg-divider, var(--lg-border-subtle, rgba(255, 255, 255, 0.14)));
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
}
.asset-relation-item.is-risk .asset-rel-type {
  border-color: var(--fg-status-warning, #f59e0b);
  color: var(--fg-status-warning, #f59e0b);
}
.asset-rel-target {
  color: var(--fg-accent-primary, var(--lg-accent-primary, #f56a1c));
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.asset-rel-target small {
  color: var(--fg-text-muted, var(--lg-text-secondary, #888));
}
.asset-rel-note {
  color: var(--fg-text-secondary, var(--lg-text-secondary, #9999a2));
}
</style>
