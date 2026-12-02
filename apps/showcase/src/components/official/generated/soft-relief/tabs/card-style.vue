<template>
  <v-tabs
    v-model="activeName"
    type="card"
    class="demo-tabs"
    @tab-click="handleClick"
  >
    <v-tab-pane label="User" name="first">User</v-tab-pane>
    <v-tab-pane label="Config" name="second">Config</v-tab-pane>
    <v-tab-pane label="Role" name="third">Role</v-tab-pane>
    <v-tab-pane label="Task" name="fourth">Task</v-tab-pane>
  </v-tabs>
</template>

<script lang="ts" setup>
import { VTabPane, VTabs } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { TabsPaneContext } from 'element-plus'

const activeName = ref('first')

const handleClick = (tab: TabsPaneContext, event: Event) => {
  console.log(tab, event)
}
</script>

<style scoped>

.demo-tabs > :deep(.el-tabs__content) {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}
</style>
