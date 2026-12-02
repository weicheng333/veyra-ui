<template>
  <div class="flex gap-2">
    <v-tag size="large">Large</v-tag>
    <v-tag>Default</v-tag>
    <v-tag size="small">Small</v-tag>
  </div>
</template>

<script setup lang="ts">
import { VTag } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.gap-2 { gap: 8px; }
</style>
