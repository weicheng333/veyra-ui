<template>
  <div class="flex flex-col items-start gap-4">
    <v-segmented v-model="value" :options="options" size="large" />
    <v-segmented v-model="value" :options="options" size="default" />
    <v-segmented v-model="value" :options="options" size="small" />
  </div>
</template>

<script lang="ts" setup>
import { VSegmented } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref('Mon')

const options = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-col { flex-direction: column; align-items: stretch; }
.items-start { align-items: flex-start; }
.gap-4 { gap: 16px; }
</style>
