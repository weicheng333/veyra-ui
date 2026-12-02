<template>
  <div class="demo-progress">
    <v-progress :text-inside="true" :stroke-width="26" :percentage="70" />
    <v-progress
      :text-inside="true"
      :stroke-width="24"
      :percentage="100"
      status="success"
    />
    <v-progress
      :text-inside="true"
      :stroke-width="22"
      :percentage="80"
      status="warning"
    />
    <v-progress
      :text-inside="true"
      :stroke-width="20"
      :percentage="50"
      status="exception"
    />
  </div>
</template>

<style scoped>
.demo-progress .el-progress--line {
  margin-bottom: 15px;
  max-width: 600px;
}
</style>

<script setup lang="ts">
import { VProgress } from '@veyra-ui/theme-soft-relief'
</script>
