<template>
  <v-text class="mx-1">Default</v-text>
  <v-text class="mx-1" type="primary">Primary</v-text>
  <v-text class="mx-1" type="success">Success</v-text>
  <v-text class="mx-1" type="info">Info</v-text>
  <v-text class="mx-1" type="warning">Warning</v-text>
  <v-text class="mx-1" type="danger">Danger</v-text>
</template>

<script setup lang="ts">
import { VText } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.mx-1 { display: inline-block; margin-inline: 4px; white-space: nowrap; }
</style>
