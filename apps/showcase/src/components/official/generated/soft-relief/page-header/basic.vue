<template>
  <v-page-header @back="goBack">
    <template #content>
      <span class="text-large font-600 mr-3"> Title </span>
    </template>
  </v-page-header>
</template>

<script lang="ts" setup>
import { VPageHeader } from '@veyra-ui/theme-soft-relief'
const goBack = () => {
  console.log('go back')
}
</script>

<style scoped>
.mr-3 { margin-inline-end: 12px; }
.font-600 { font-weight: 600; }
.text-large { font-size: 16px; }
</style>
