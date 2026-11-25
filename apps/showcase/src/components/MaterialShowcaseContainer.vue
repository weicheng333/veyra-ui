<script setup lang="ts">
import { useId, useSlots } from 'vue'
import MaterialToolbar from './MaterialToolbar.vue'
import MaterialDetailPanel from './MaterialDetailPanel.vue'
import { materialPanels, type MaterialPanel } from './material-panels'

withDefaults(defineProps<{ as?: 'article' | 'section' | 'div' | 'li' }>(), { as: 'article' })
const slots = useSlots()
const active = defineModel<MaterialPanel | null>('active', { default: null })
const prefix = 'material-' + useId()
const availablePanels = () => materialPanels.filter(panel => slots[panel])

function toggle(panel: MaterialPanel) {
  active.value = active.value === panel ? null : panel
}
</script>

<template>
  <component :is="as" class="material-showcase">
    <slot name="heading" />
    <div v-if="$slots.default" class="material-preview"><slot /></div>
    <div v-if="availablePanels().length" class="material-controls">
      <MaterialToolbar :panels="availablePanels()" :active="active" :prefix="prefix" @toggle="toggle" />
      <MaterialDetailPanel
        v-for="panel in availablePanels()"
        :id="prefix + '-' + panel"
        :key="panel"
        :panel="panel"
        :open="active === panel"
      ><slot :name="panel" /></MaterialDetailPanel>
    </div>
  </component>
</template>

<style scoped>
.material-showcase, .material-preview, .material-controls { min-width: 0; }
</style>
