<script setup lang="ts">
import { ArrowUp } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass/icon'
import { useI18n } from 'vue-i18n'
import type { MaterialPanel } from './material-panels'

defineProps<{ id: string; panel: MaterialPanel; open: boolean }>()
defineEmits<{ close: [] }>()
const { locale } = useI18n()
const collapseLabel = () => (locale.value === 'zh-CN' ? '收起' : 'Collapse')
</script>

<template>
  <div
    :id="id"
    class="material-detail-panel"
    :class="{ 'is-expanded': open }"
    :data-material-panel="panel"
    :inert="!open"
    role="region"
    :aria-labelledby="id + '-trigger'"
  >
    <div class="material-detail-inner">
      <div class="material-detail-body">
        <slot />
      </div>
      <div class="material-detail-footer" data-lk-off>
        <button type="button" @click="$emit('close')">
          <VIcon aria-hidden="true"><ArrowUp /></VIcon>
          {{ collapseLabel() }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.material-detail-panel {
  --cb-bg: var(--lk-well, var(--fg-surface-deep, #18181c));
  --cb-fg: var(--fg, var(--fg-code-text, #e2e2e7));
  --cb-muted: var(--muted, var(--fg-text-secondary, #9999a2));
  --cb-line: var(--line, var(--fg-divider, rgba(255, 255, 255, 0.1)));
  display: grid;
  grid-template-rows: 0fr;
  overflow-anchor: none;
  min-width: 0;
  transition: grid-template-rows 220ms cubic-bezier(.2, .75, .25, 1);
}
.material-detail-panel.is-expanded {
  grid-template-rows: 1fr;
}
.material-detail-inner {
  min-height: 0;
  min-width: 0;
  overflow: clip;
  background: var(--cb-bg);
  color: var(--cb-fg);
}
.material-detail-panel.is-expanded .material-detail-inner {
  border-block-start: 1px solid var(--cb-line);
}
.material-detail-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  padding: 14px 16px;
  min-width: 0;
  overflow-wrap: anywhere;
}
.material-detail-body > :deep(p),
.material-detail-body > :deep(h5) {
  margin: 0;
  color: var(--cb-fg);
}
.material-detail-body > :deep(.fnd-note) {
  color: var(--cb-muted);
}
/* Flatten CodeBlock inside MaterialDetailPanel so the drawer never renders a code-box inside a code-box. */
.material-detail-panel[data-material-panel="code"] .material-detail-body:not(:has(> :not(.code-block))) {
  padding: 0;
  gap: 0;
}
.material-detail-body > :deep(.code-block) {
  margin: 0;
  min-width: 0;
  border-radius: 0;
  border-inline: 0;
}
.material-detail-body:has(> :not(.code-block)) > :deep(.code-block) {
  margin-inline: -16px;
}
.material-detail-body > :deep(.code-block:first-child) {
  border-block-start: 0;
}
.material-detail-body > :deep(.code-block:last-child) {
  border-block-end: 0;
}
.material-detail-body:has(> :not(.code-block)) > :deep(.code-block:last-child) {
  margin-block-end: -14px;
}
.material-detail-body > :deep(.code-block + .code-block) {
  border-block-start: 1px solid var(--cb-line);
}
.material-detail-footer {
  display: flex;
  justify-content: center;
  border-block-start: 1px solid var(--cb-line);
  padding: 2px 12px;
}
.material-detail-footer button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 40px;
  padding-inline: 10px;
  border: 0;
  color: var(--cb-muted);
  background: transparent;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.material-detail-footer button:hover {
  color: var(--cb-fg);
  text-decoration: underline;
}
@media (prefers-reduced-motion: reduce) {
  .material-detail-panel { transition: none; }
}
</style>
