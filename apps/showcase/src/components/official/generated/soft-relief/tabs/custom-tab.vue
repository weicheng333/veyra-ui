<template>
  <v-tabs type="border-card" class="demo-tabs">
    <v-tab-pane>
      <template #label>
        <span class="custom-tabs-label">
          <v-icon><calendar /></v-icon>
          <span>Route</span>
        </span>
      </template>
      Route
    </v-tab-pane>
    <v-tab-pane label="Config">Config</v-tab-pane>
    <v-tab-pane label="Role">Role</v-tab-pane>
    <v-tab-pane label="Task">Task</v-tab-pane>
  </v-tabs>
</template>

<script lang="ts" setup>
import { VIcon, VTabPane, VTabs } from '@veyra-ui/theme-soft-relief'
import { Calendar } from '@element-plus/icons-vue'
</script>

<style scoped>

.demo-tabs > :deep(.el-tabs__content) {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}
.demo-tabs .custom-tabs-label :deep(.el-icon) {
  vertical-align: middle;
}
.demo-tabs .custom-tabs-label span {
  vertical-align: middle;
  margin-left: 4px;
}
</style>
