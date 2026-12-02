<template>
  <div class="demo-time-range flex flex-wrap gap-4">
    <v-time-select
      v-model="startTime"
      style="width: 240px"
      :max-time="endTime"
      placeholder="Start time"
      start="08:30"
      step="00:15"
      end="18:30"
    />
    <v-time-select
      v-model="endTime"
      style="width: 240px"
      :min-time="startTime"
      placeholder="End time"
      start="08:30"
      step="00:15"
      end="18:30"
    />
  </div>
</template>

<script lang="ts" setup>
import { VTimeSelect } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const startTime = ref('')
const endTime = ref('')
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-4 { gap: 16px; }
</style>
