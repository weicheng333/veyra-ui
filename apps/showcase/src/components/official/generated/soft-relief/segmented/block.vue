<template>
  <div>
    <v-segmented v-model="value" :options="options" block />
  </div>
</template>

<script lang="ts" setup>
import { VSegmented } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref('Mon')

const options = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sunday long long long long long long long',
]
</script>

<style scoped>
.block { display: block; }
</style>
