<template>
  <v-radio-group v-model="tabPosition" style="margin-bottom: 30px">
    <v-radio-button value="top">top</v-radio-button>
    <v-radio-button value="right">right</v-radio-button>
    <v-radio-button value="bottom">bottom</v-radio-button>
    <v-radio-button value="left">left</v-radio-button>
  </v-radio-group>

  <v-tabs :tab-position="tabPosition" style="height: 200px" class="demo-tabs">
    <v-tab-pane label="User">User</v-tab-pane>
    <v-tab-pane label="Config">Config</v-tab-pane>
    <v-tab-pane label="Role">Role</v-tab-pane>
    <v-tab-pane label="Task">Task</v-tab-pane>
  </v-tabs>
</template>

<script lang="ts" setup>
import { VRadioButton, VRadioGroup, VTabPane, VTabs } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { TabsInstance } from 'element-plus'

const tabPosition = ref<TabsInstance['tabPosition']>('left')
</script>

<style scoped>
.demo-tabs > :deep(.el-tabs__content) {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}

:deep(.el-tabs--right .el-tabs__content), :deep(.el-tabs--left .el-tabs__content) {
  height: 100%;
}
</style>
