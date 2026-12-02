<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" :plain="true" @click="open6">Primary</v-button>
    <v-button class="!ml-0" :plain="true" @click="open2">Success</v-button>
    <v-button class="!ml-0" :plain="true" @click="open3">Warning</v-button>
    <v-button class="!ml-0" :plain="true" @click="open1">Info</v-button>
    <v-button class="!ml-0" :plain="true" @click="open4">Error</v-button>
    <v-button class="!ml-0" :plain="true" @click="open5">
      Won't close automatically
    </v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VMessage } from '@veyra-ui/theme-soft-relief'
const open1 = () => {
  VMessage({
    showClose: true,
    message: 'This is a info message.',
  })
}
const open2 = () => {
  VMessage({
    showClose: true,
    message: 'Congrats, this is a success message.',
    type: 'success',
  })
}
const open3 = () => {
  VMessage({
    showClose: true,
    message: 'Warning, this is a warning message.',
    type: 'warning',
  })
}
const open4 = () => {
  VMessage({
    showClose: true,
    message: 'Oops, this is a error message.',
    type: 'error',
  })
}
const open5 = () => {
  VMessage({
    showClose: true,
    message: 'Oops, this is a message that does not automatically close.',
    duration: 0,
  })
}
const open6 = () => {
  VMessage({
    showClose: true,
    message: 'This is a primary message.',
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
