<template>
  <div class="demo-progress">
    <v-progress type="circle" :percentage="0" />
    <v-progress type="circle" :percentage="25" />
    <v-progress type="circle" :percentage="100" status="success" />
    <v-progress type="circle" :percentage="70" status="warning" />
    <v-progress type="circle" :percentage="50" status="exception" />
  </div>
</template>

<style scoped>
.demo-progress .el-progress--circle {
  margin-right: 15px;
}
</style>

<script setup lang="ts">
import { VProgress } from '@veyra-ui/theme-soft-relief'
</script>
