<template>
  <v-color-picker-panel v-model="color" show-alpha />
</template>

<script lang="ts" setup>
import { VColorPickerPanel } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const color = ref('rgba(19, 206, 102, 0.8)')
</script>
