<template>
  <div style="max-width: 600px">
    <v-alert title="Primary alert" type="primary" effect="dark" />
    <v-alert title="Success alert" type="success" effect="dark" />
    <v-alert title="Info alert" type="info" effect="dark" />
    <v-alert title="Warning alert" type="warning" effect="dark" />
    <v-alert title="Error alert" type="error" effect="dark" />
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
