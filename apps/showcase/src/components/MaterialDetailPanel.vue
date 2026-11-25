<script setup lang="ts">
import type { MaterialPanel } from './material-panels'

defineProps<{ id: string; panel: MaterialPanel; open: boolean }>()
</script>

<template>
  <div
    v-show="open"
    :id="id"
    class="material-detail-panel"
    :data-material-panel="panel"
    role="region"
    :aria-labelledby="id + '-trigger'"
  >
    <slot />
  </div>
</template>

<style scoped>
.material-detail-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--fg-space-3);
  margin-block-start: var(--fg-space-2);
  padding-block-start: var(--fg-space-3);
  border-block-start: 1px solid var(--fg-divider);
  min-width: 0;
  overflow-wrap: anywhere;
  animation: material-detail-enter var(--uds-motion-fast) var(--uds-easing-standard);
}
.material-detail-panel > :deep(p) { margin: 0; }
.material-detail-panel > :deep(.fg-code) { margin: 0; min-width: 0; }
@keyframes material-detail-enter {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .material-detail-panel { animation: none; }
}
</style>
