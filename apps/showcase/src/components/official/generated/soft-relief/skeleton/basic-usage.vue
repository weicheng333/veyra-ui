<template>
  <v-skeleton />
  <br />
  <v-skeleton style="--el-skeleton-circle-size: 100px">
    <template #template>
      <v-skeleton-item variant="circle" />
    </template>
  </v-skeleton>
</template>

<script setup lang="ts">
import { VSkeleton, VSkeletonItem } from '@veyra-ui/theme-soft-relief'
</script>
