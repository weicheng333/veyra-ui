<template>
  <v-page-header icon="">
    <template #content>
      <span class="text-large font-600 mr-3"> Title </span>
    </template>
  </v-page-header>
</template>

<script setup lang="ts">
import { VPageHeader } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.mr-3 { margin-inline-end: 12px; }
.font-600 { font-weight: 600; }
.text-large { font-size: 16px; }
</style>
