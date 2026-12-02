<template>
  <v-text class="mx-1" size="large">Large</v-text>
  <v-text class="mx-1">Default</v-text>
  <v-text class="mx-1" size="small">Small</v-text>
</template>

<script setup lang="ts">
import { VText } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.mx-1 { display: inline-block; margin-inline: 4px; white-space: nowrap; }
</style>
