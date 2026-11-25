<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Collection, Document, Grid } from '@element-plus/icons-vue'
import type { MaterialPanel } from './material-panels'

defineProps<{ panels: MaterialPanel[]; active: MaterialPanel | null; prefix: string }>()
defineEmits<{ toggle: [panel: MaterialPanel] }>()
const { locale } = useI18n()
const labels = {
  spec: ['规范与适配', 'Specifications & adapter', Collection],
  code: ['查看代码', 'View code', Document],
  usage: ['应用示例', 'Usage example', Grid],
} as const
</script>

<template>
  <div class="material-toolbar" role="group" :aria-label="locale === 'zh-CN' ? '物料详情' : 'Material details'">
    <button
      v-for="panel in panels"
      :id="prefix + '-' + panel + '-trigger'"
      :key="panel"
      type="button"
      :data-material-action="panel"
      :aria-expanded="active === panel"
      :aria-controls="prefix + '-' + panel"
      @click="$emit('toggle', panel)"
    >
      <ElIcon aria-hidden="true"><component :is="labels[panel][2]" /></ElIcon>
      {{ labels[panel][locale === 'zh-CN' ? 0 : 1] }}
    </button>
  </div>
</template>

<style scoped>
.material-toolbar {
  display: flex;
  align-items: center;
  /* Keep spec / code / usage on one row; scroll horizontally if space runs out. */
  flex-wrap: nowrap;
  gap: var(--fg-space-1) var(--fg-space-2);
  padding-block-start: var(--fg-space-2);
  overflow-x: auto;
}
.material-toolbar button {
  display: inline-flex;
  align-items: center;
  flex: none;
  white-space: nowrap;
  gap: 0.35em;
  padding: var(--fg-space-1) var(--fg-space-2);
  min-height: 32px;
  border: 1px solid transparent;
  border-radius: var(--fg-radius-compact);
  background: transparent;
  color: var(--fg-text-secondary);
  font: 500 var(--uds-type-small-size) / var(--uds-type-small-leading) var(--uds-font-family-ui);
  cursor: pointer;
}
.material-toolbar button:hover,
.material-toolbar button[aria-expanded="true"] {
  background: var(--fg-surface-tint-start);
  color: var(--fg-text-primary);
}
.material-toolbar button[aria-expanded="true"] { border-color: var(--fg-border-soft); }
.material-toolbar button:focus-visible { outline: none; box-shadow: var(--fg-focus-soft); }
</style>
