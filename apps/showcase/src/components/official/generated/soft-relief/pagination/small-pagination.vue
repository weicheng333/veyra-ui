<template>
  <v-pagination size="small" layout="prev, pager, next" :total="50" />
  <v-pagination
    size="small"
    background
    layout="prev, pager, next"
    :total="50"
    class="mt-4"
  />
</template>

<script setup lang="ts">
import { VPagination } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.mt-4 { margin-block-start: 16px; }
</style>
