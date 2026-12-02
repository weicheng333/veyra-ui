<template>
  <div class="example-basic">
    <v-time-picker v-model="value1" placeholder="Arbitrary time" />
    <v-time-picker
      v-model="value2"
      arrow-control
      placeholder="Arbitrary time"
    />
  </div>
</template>

<script lang="ts" setup>
import { VTimePicker } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value1 = ref()
const value2 = ref()
</script>

<style scoped>

:deep(.example-basic .el-date-editor) {
  margin: 8px;
}
</style>
