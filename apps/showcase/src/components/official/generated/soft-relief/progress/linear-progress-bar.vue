<template>
  <div class="demo-progress">
    <v-progress :percentage="50" />
    <v-progress :percentage="100" :format="format" />
    <v-progress :percentage="100" status="success" />
    <v-progress :percentage="100" status="warning" />
    <v-progress :percentage="50" status="exception" />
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
