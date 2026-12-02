<template>
  <v-switch v-model="value1" />
  <v-switch
    v-model="value2"
    class="ml-2"
    style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
  />
</template>

<script lang="ts" setup>
import { VSwitch } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value1 = ref(true)
const value2 = ref(true)
</script>

<style scoped>
.ml-2 { margin-inline-start: 8px; }
</style>
