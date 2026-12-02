<template>
  <v-button plain @click="open('')"> Default </v-button>
  <v-button plain type="success" @click="open('success')"> Success </v-button>
  <v-button plain type="warning" @click="open('warning')"> Warning </v-button>
  <v-button plain type="danger" @click="open('error')"> Error </v-button>
  <v-button plain type="info" @click="open('info')"> Info </v-button>
  <v-button plain @click="openCustomColor"> Custom color </v-button>
  <v-button plain @click="openWithoutPause"> No pause on hover </v-button>
</template>

<script lang="ts" setup>
import { VButton, VNotification } from '@veyra-ui/theme-soft-relief'
function open(type: string) {
  VNotification({
    title: `${type || 'Default'} progress`,
    message: 'Hover to pause the timer and progress bar',
    type: type as any,
    duration: 6000,
    progress: true,
  })
}

function openWithoutPause() {
  VNotification({
    title: 'No pause on hover',
    message: 'Timer and progress bar keep running even when hovering',
    duration: 6000,
    progress: true,
    pauseOnHover: false,
  })
}

function openCustomColor() {
  VNotification({
    title: 'Custom color',
    message: 'Custom progress bar color overrides the default',
    duration: 6000,
    progress: {
      color: [
        { color: '#f56c6c', percentage: 20 },
        { color: '#e6a23c', percentage: 40 },
        { color: '#5cb87a', percentage: 60 },
        { color: '#1989fa', percentage: 80 },
        { color: '#6f7ad3', percentage: 100 },
      ],
    },
  })
}
</script>
