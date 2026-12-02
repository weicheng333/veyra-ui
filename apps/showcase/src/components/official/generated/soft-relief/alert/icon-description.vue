<template>
  <div style="max-width: 600px">
    <v-alert
      title="Primary alert"
      type="primary"
      description="More text description"
      show-icon
    />
    <v-alert
      title="Success alert"
      type="success"
      description="More text description"
      show-icon
    />
    <v-alert
      title="Info alert"
      type="info"
      description="More text description"
      show-icon
    />
    <v-alert
      title="Warning alert"
      type="warning"
      description="More text description"
      show-icon
    />
    <v-alert
      title="Error alert"
      type="error"
      description="More text description"
      show-icon
    />
  </div>
</template>

<script setup lang="ts">
import { VAlert } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.el-alert {
  margin: 20px 0 0;
}
.el-alert:first-child {
  margin: 0;
}
</style>
