<template>
  <v-switch v-model="value1" loading />
  <v-switch v-model="value2" loading class="ml-2" />
</template>

<script lang="ts" setup>
import { VSwitch } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value1 = ref(true)
const value2 = ref(false)
</script>

<style scoped>
.ml-2 { margin-inline-start: 8px; }
</style>
