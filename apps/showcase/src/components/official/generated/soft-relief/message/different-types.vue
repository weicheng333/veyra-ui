<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" :plain="true" @click="open5">Primary</v-button>
    <v-button class="!ml-0" :plain="true" @click="open2">Success</v-button>
    <v-button class="!ml-0" :plain="true" @click="open3">Warning</v-button>
    <v-button class="!ml-0" :plain="true" @click="open1">Info</v-button>
    <v-button class="!ml-0" :plain="true" @click="open4">Error</v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VMessage } from '@veyra-ui/theme-soft-relief'
const open1 = () => {
  VMessage('This is a info message.')
}
const open2 = () => {
  VMessage({
    message: 'Congrats, this is a success message.',
    type: 'success',
  })
}
const open3 = () => {
  VMessage({
    message: 'Warning, this is a warning message.',
    type: 'warning',
  })
}
const open4 = () => {
  VMessage.error('Oops, this is a error message.')
}
const open5 = () => {
  VMessage.primary('This is a primary message.')
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
