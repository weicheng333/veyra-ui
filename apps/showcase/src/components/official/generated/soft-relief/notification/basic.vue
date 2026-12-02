<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" plain @click="open1">
      Closes automatically
    </v-button>
    <v-button class="!ml-0" plain @click="open2">
      Won't close automatically
    </v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VNotification } from '@veyra-ui/theme-soft-relief'
import { h } from 'vue'


const open1 = () => {
  VNotification({
    title: 'Title',
    message: h('i', { style: 'color: teal' }, 'This is a reminder'),
  })
}

const open2 = () => {
  VNotification({
    title: 'Prompt',
    message: 'This is a message that does not automatically close',
    duration: 0,
  })
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
