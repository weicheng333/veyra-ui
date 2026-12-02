<template>
  <div class="flex flex-wrap items-center gap-4">
    <v-input-number v-model="num1" size="large" />
    <v-input-number v-model="num2" />
    <v-input-number v-model="num3" size="small" />
  </div>
</template>

<script lang="ts" setup>
import { VInputNumber } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const num1 = ref(1)
const num2 = ref(2)
const num3 = ref(3)
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.items-center { align-items: center; }
.gap-4 { gap: 16px; }
</style>
