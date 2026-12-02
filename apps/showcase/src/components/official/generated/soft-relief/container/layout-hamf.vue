<template>
  <div class="common-layout">
    <v-container>
      <v-header>Header</v-header>
      <v-container>
        <v-aside width="200px">Aside</v-aside>
        <v-container>
          <v-main>Main</v-main>
          <v-footer>Footer</v-footer>
        </v-container>
      </v-container>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { VAside, VContainer, VFooter, VHeader, VMain } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.common-layout :deep(.el-header),
.common-layout :deep(.el-footer),
.common-layout :deep(.el-main),
.common-layout :deep(.el-aside) {
  display: flex;
  justify-content: center;
  align-items: center;
}
.common-layout :deep(.el-header),
.common-layout :deep(.el-footer) {
  background-color: var(--el-color-primary-light-7);
  color: var(--el-text-color-primary);
  text-align: center;
}
.common-layout :deep(.el-aside) {
  background-color: var(--el-color-primary-light-8);
  color: var(--el-text-color-primary);
  text-align: center;
}
.common-layout :deep(.el-main) {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-text-color-primary);
  text-align: center;
  height: 150px;
}
</style>
