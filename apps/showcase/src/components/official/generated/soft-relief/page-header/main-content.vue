<template>
  <v-page-header>
    <template #content>
      <span class="text-large font-600 mr-3"> Title </span>
    </template>
    <div class="mt-4 text-sm font-bold">
      Your additional content can be added with default slot, You may put as
      many content as you want here.
    </div>
  </v-page-header>
</template>

<script setup lang="ts">
import { VPageHeader } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.mr-3 { margin-inline-end: 12px; }
.mt-4 { margin-block-start: 16px; }
.font-600 { font-weight: 600; }
.text-sm { font-size: 14px; line-height: 20px; }
.text-large { font-size: 16px; }
</style>
