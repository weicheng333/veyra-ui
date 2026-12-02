<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" plain @click="open5">Primary</v-button>
    <v-button class="!ml-0" plain @click="open1">Success</v-button>
    <v-button class="!ml-0" plain @click="open2">Warning</v-button>
    <v-button class="!ml-0" plain @click="open3">Info</v-button>
    <v-button class="!ml-0" plain @click="open4">Error</v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VNotification } from '@veyra-ui/theme-soft-relief'
const open1 = () => {
  VNotification({
    title: 'Success',
    message: 'This is a success message',
    type: 'success',
  })
}

const open2 = () => {
  VNotification({
    title: 'Warning',
    message: 'This is a warning message',
    type: 'warning',
  })
}

const open3 = () => {
  VNotification.info({
    title: 'Info',
    message: 'This is an info message',
  })
}

const open4 = () => {
  VNotification.error({
    title: 'Error',
    message: 'This is an error message',
  })
}

const open5 = () => {
  VNotification({
    title: 'Primary',
    message: 'This is a primary message',
    type: 'primary',
  })
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
