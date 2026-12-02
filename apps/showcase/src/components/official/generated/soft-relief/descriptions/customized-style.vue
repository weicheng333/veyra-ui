<template>
  <v-descriptions title="Customized style list" :column="3" border>
    <v-descriptions-item
      label="Username"
      label-align="right"
      align="center"
      label-class-name="my-label"
      class-name="my-content"
      width="150px"
    >
      kooriookami
    </v-descriptions-item>
    <v-descriptions-item label="Telephone" label-align="right" align="center">
      18100000000
    </v-descriptions-item>
    <v-descriptions-item label="Place" label-align="right" align="center">
      Suzhou
    </v-descriptions-item>
    <v-descriptions-item label="Remarks" label-align="right" align="center">
      <v-tag size="small">School</v-tag>
    </v-descriptions-item>
    <v-descriptions-item label="Address" label-align="right" align="center">
      No.1188, Wuzhong Avenue, Wuzhong District, Suzhou, Jiangsu Province
    </v-descriptions-item>
  </v-descriptions>
</template>

<style scoped>
:deep(.my-label) {
  background: var(--el-color-success-light-9) !important;
}
:deep(.my-content) {
  background: var(--el-color-danger-light-9);
}
</style>

<script setup lang="ts">
import { VDescriptions, VDescriptionsItem, VTag } from '@veyra-ui/theme-soft-relief'
</script>
