<template>
  <div class="flex flex-col items-start gap-4">
    <v-segmented v-model="value" :options="options" disabled />
    <v-segmented v-model="value" :options="options" />
  </div>
</template>

<script lang="ts" setup>
import { VSegmented } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref('Mon')
const options = [
  {
    label: 'Mon',
    value: 'Mon',
    disabled: true,
  },
  {
    label: 'Tue',
    value: 'Tue',
  },
  {
    label: 'Wed',
    value: 'Wed',
    disabled: true,
  },
  {
    label: 'Thu',
    value: 'Thu',
  },
  {
    label: 'Fri',
    value: 'Fri',
    disabled: true,
  },
  {
    label: 'Sat',
    value: 'Sat',
  },
  {
    label: 'Sun',
    value: 'Sun',
  },
]
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-col { flex-direction: column; align-items: stretch; }
.items-start { align-items: flex-start; }
.gap-4 { gap: 16px; }
</style>
