<template>
  <div style="max-width: 600px">
    <v-alert title="Primary alert" type="primary" center show-icon />
    <v-alert title="Success alert" type="success" center show-icon />
    <v-alert title="Info alert" type="info" center show-icon />
    <v-alert title="Warning alert" type="warning" center show-icon />
    <v-alert title="Error alert" type="error" center show-icon />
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
