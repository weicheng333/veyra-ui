<template>
  <div class="demo-progress">
    <v-progress :percentage="50" :indeterminate="true" />
    <v-progress :percentage="100" :format="format" :indeterminate="true" />
    <v-progress
      :percentage="100"
      status="success"
      :indeterminate="true"
      :duration="5"
    />
    <v-progress
      :percentage="100"
      status="warning"
      :indeterminate="true"
      :duration="1"
    />
    <v-progress :percentage="50" status="exception" :indeterminate="true" />
  </div>
</template>

<script lang="ts" setup>
import { VProgress } from '@veyra-ui/theme-soft-relief'
const format = (percentage) => (percentage === 100 ? 'Full' : `${percentage}%`)
</script>

<style scoped>
.demo-progress .el-progress--line {
  margin-bottom: 15px;
  max-width: 600px;
}
</style>
