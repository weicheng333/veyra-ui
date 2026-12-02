<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" plain @click="open1"> Top Right </v-button>
    <v-button class="!ml-0" plain @click="open2"> Bottom Right </v-button>
    <v-button class="!ml-0" plain @click="open3"> Bottom Left </v-button>
    <v-button class="!ml-0" plain @click="open4"> Top Left </v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VNotification } from '@veyra-ui/theme-soft-relief'
const open1 = () => {
  VNotification({
    title: 'Custom Position',
    message: "I'm at the top right corner",
  })
}

const open2 = () => {
  VNotification({
    title: 'Custom Position',
    message: "I'm at the bottom right corner",
    position: 'bottom-right',
  })
}

const open3 = () => {
  VNotification({
    title: 'Custom Position',
    message: "I'm at the bottom left corner",
    position: 'bottom-left',
  })
}

const open4 = () => {
  VNotification({
    title: 'Custom Position',
    message: "I'm at the top left corner",
    position: 'top-left',
  })
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
