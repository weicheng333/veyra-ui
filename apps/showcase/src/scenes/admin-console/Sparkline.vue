<template>
  <svg class="spark" viewBox="0 0 72 24" preserveAspectRatio="none" aria-hidden="true">
    <polyline
      :points="points"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      vector-effect="non-scaling-stroke"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ values: number[] }>()

const points = computed(() =>
  props.values
    .map((value, i) => {
      const x = (i / (props.values.length - 1)) * 72
      const y = 22 - value * 20
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' '),
)
</script>

<style scoped>
.spark {
  display: block;
  width: 100%;
  height: 26px;
  opacity: 0.9;
}
</style>
