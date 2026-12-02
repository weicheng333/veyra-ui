<template>
  <div class="flex flex-col items-center">
    <v-switch
      v-model="disabled"
      active-text="Disabled"
      inactive-text="Enabled"
    />
    <v-date-picker-panel v-model="value" :disabled="disabled" />
  </div>
</template>

<script lang="ts" setup>
import { VDatePickerPanel, VSwitch } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref()
const disabled = ref(true)
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-col { flex-direction: column; align-items: stretch; }
.items-center { align-items: center; }
</style>
