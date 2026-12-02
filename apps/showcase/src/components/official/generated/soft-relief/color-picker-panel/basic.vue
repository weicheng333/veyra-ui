<template>
  <v-color-picker-panel v-model="color" />
</template>

<script lang="ts" setup>
import { VColorPickerPanel } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const color = ref('#409EFF')
</script>
