<template>
  <div class="flex justify-center">
    <v-date-picker-panel v-model="value" />
  </div>
</template>

<script lang="ts" setup>
import { VDatePickerPanel } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref()
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.justify-center { justify-content: center; }
</style>
