<template>
  <v-pagination
    :page-size="20"
    :pager-count="11"
    layout="prev, pager, next"
    :total="1000"
  />
</template>

<script setup lang="ts">
import { VPagination } from '@veyra-ui/theme-soft-relief'
</script>
