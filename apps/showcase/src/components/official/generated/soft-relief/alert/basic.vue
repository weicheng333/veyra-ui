<template>
  <div style="max-width: 600px">
    <v-alert title="Primary alert" type="primary" />
    <v-alert title="Success alert" type="success" />
    <v-alert title="Info alert" type="info" />
    <v-alert title="Warning alert" type="warning" />
    <v-alert title="Error alert" type="error" />
  </div>
</template>

<style scoped>
.el-alert {
  margin: 20px 0 0;
}
.el-alert:first-child {
  margin: 0;
}
</style>

<script setup lang="ts">
import { VAlert } from '@veyra-ui/theme-soft-relief'
</script>
