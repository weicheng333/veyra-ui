<template>
  <v-button plain @click="open"> Hide close button </v-button>
</template>

<script lang="ts" setup>
import { VButton, VNotification } from '@veyra-ui/theme-soft-relief'
const open = () => {
  VNotification.success({
    title: 'Info',
    message: 'This is a message without close button',
    showClose: false,
  })
}
</script>
