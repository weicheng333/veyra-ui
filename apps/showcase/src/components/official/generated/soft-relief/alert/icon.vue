<template>
  <div style="max-width: 600px">
    <v-alert title="Primary alert" type="primary" show-icon />
    <v-alert title="Success alert" type="success" show-icon />
    <v-alert title="Info alert" type="info" show-icon />
    <v-alert title="Warning alert" type="warning" show-icon />
    <v-alert title="Error alert" type="error" show-icon />
    <v-alert title="Error alert with custom icon" type="error" show-icon>
      <template #icon>
        <Bell />
      </template>
    </v-alert>
  </div>
</template>

<script lang="ts" setup>
import { VAlert } from '@veyra-ui/theme-soft-relief'
import { Bell } from '@element-plus/icons-vue'
</script>

<style scoped>
.el-alert {
  margin: 20px 0 0;
}
.el-alert:first-child {
  margin: 0;
}
</style>
