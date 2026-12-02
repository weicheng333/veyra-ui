<template>
  <div class="demo-color-sizes">
    <v-color-picker v-model="color" size="large" />
    <v-color-picker v-model="color" />
    <v-color-picker v-model="color" size="small" />
  </div>
</template>

<script lang="ts" setup>
import { VColorPicker } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const color = ref('#409EFF')
</script>

<style scoped>

:deep(.demo-color-sizes .el-color-picker:not(:last-child)) {
  margin-right: 16px;
}
</style>
