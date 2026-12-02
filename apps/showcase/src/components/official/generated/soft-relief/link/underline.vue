<template>
  <div>
    <v-link>default</v-link>
    <v-link underline="always">always</v-link>
    <v-link underline="hover">hover</v-link>
    <v-link underline="never">never</v-link>
  </div>
</template>

<style scoped>
.el-link {
  margin-right: 8px;
}
</style>

<script setup lang="ts">
import { VLink } from '@veyra-ui/theme-soft-relief'
</script>
