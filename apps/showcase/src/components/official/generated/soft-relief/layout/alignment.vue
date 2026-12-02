<template>
  <v-row class="row-bg">
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple-light" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
  </v-row>
  <v-row class="row-bg" justify="center">
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple-light" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
  </v-row>
  <v-row class="row-bg" justify="end">
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple-light" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
  </v-row>
  <v-row class="row-bg" justify="space-between">
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple-light" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
  </v-row>
  <v-row class="row-bg" justify="space-around">
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple-light" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
  </v-row>
  <v-row class="row-bg" justify="space-evenly">
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple-light" /></v-col>
    <v-col :span="6"><div class="grid-content ep-bg-purple" /></v-col>
  </v-row>
</template>

<style scoped>

:deep(.el-row) {
  margin-bottom: 20px;
}
:deep(.el-row:last-child) {
  margin-bottom: 0;
}
:deep(.el-col) {
  border-radius: 4px;
}
.grid-content {
  border-radius: 4px;
  min-height: 36px;
}

.row-bg {
  padding: 10px 8px;
  border-radius: 8px;
  background-color: color-mix(in srgb, var(--el-bg-color, #f5f7fa) 72%, var(--el-fill-color-light, #f5f7fa));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-border-color, #dcdfe6) 85%, transparent);
}
.ep-bg-purple-dark {
  background: color-mix(in srgb, var(--el-color-primary, #409eff) 58%, var(--el-bg-color, #ffffff));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary, #409eff) 72%, transparent);
}
.ep-bg-purple {
  background: color-mix(in srgb, var(--el-color-primary, #409eff) 38%, var(--el-bg-color, #ffffff));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary, #409eff) 48%, transparent);
}
.ep-bg-purple-light {
  background: color-mix(in srgb, var(--el-color-primary, #409eff) 18%, var(--el-bg-color, #ffffff));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary, #409eff) 30%, transparent);
}
</style>

<script setup lang="ts">
import { VCol, VRow } from '@veyra-ui/theme-soft-relief'
</script>
