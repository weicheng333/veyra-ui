<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" :plain="true" @click="open5">Primary</v-button>
    <v-button class="!ml-0" :plain="true" @click="open1">Success</v-button>
    <v-button class="!ml-0" :plain="true" @click="open2">Warning</v-button>
    <v-button class="!ml-0" :plain="true" @click="open3">Info</v-button>
    <v-button class="!ml-0" :plain="true" @click="open4">Error</v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VMessage } from '@veyra-ui/theme-soft-relief'
const open1 = () => {
  VMessage({
    message: 'Congrats, this is a success message.',
    type: 'success',
    plain: true,
  })
}
const open2 = () => {
  VMessage({
    message: 'Warning, this is a warning message.',
    type: 'warning',
    plain: true,
  })
}
const open3 = () => {
  VMessage({
    message: 'This is a info message.',
    type: 'info',
    plain: true,
  })
}
const open4 = () => {
  VMessage({
    message: 'Oops, this is a error message.',
    type: 'error',
    plain: true,
  })
}
const open5 = () => {
  VMessage({
    message: 'This is a primary message.',
    type: 'primary',
    plain: true,
  })
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
