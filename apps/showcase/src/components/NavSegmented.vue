<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import GooIndicator from './GooIndicator.vue'

defineProps<{ options: { label: string; value: string }[] }>()
const selected = defineModel<string>()
const host = ref<HTMLElement>()
const indicator = ref({ left: 0, width: 0 })
const switching = ref(false)
let observer: ResizeObserver | undefined
let timer: number | undefined

function measure(): void {
  const root = host.value
  const item = root?.querySelector('.el-segmented__item:has(input:checked)')
  if (!root || !item) return
  const bounds = item.getBoundingClientRect()
  indicator.value = { left: bounds.left - root.getBoundingClientRect().left, width: bounds.width }
}

watch(selected, async () => {
  await nextTick()
  measure()
  switching.value = true
  window.clearTimeout(timer)
  timer = window.setTimeout(() => { switching.value = false }, 900)
})

onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  if (host.value) {
    observer.observe(host.value)
    host.value.querySelectorAll('.el-segmented__item').forEach(item => observer?.observe(item))
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.clearTimeout(timer)
})
</script>

<template>
  <div ref="host" class="nav-segmented">
    <GooIndicator v-if="indicator.width" v-bind="indicator" :height="32" :switching="switching" />
    <el-segmented v-model="selected" :options="options" />
  </div>
</template>

<style scoped>
.nav-segmented { position: relative; display: inline-flex; max-width: 100%; }
.nav-segmented :deep(.el-segmented) {
  z-index: 1;
  padding: 0;
  background: transparent;
  --el-segmented-color: var(--fg-text-secondary);
  --el-segmented-item-selected-color: var(--fg-text-primary);
  --el-segmented-item-hover-color: var(--fg-text-primary);
  --el-segmented-item-hover-bg-color: transparent;
  --el-segmented-item-active-bg-color: transparent;
}
.nav-segmented :deep(.el-segmented__item) { padding-inline: 14px; min-height: 38px; }
.nav-segmented :deep(.el-segmented__item-selected) { opacity: 0; }
.nav-segmented :deep(.el-segmented__item:has(input:focus-visible)) {
  outline: none;
  box-shadow: var(--fg-focus-soft);
  border-radius: var(--fg-radius-pill);
}
</style>
