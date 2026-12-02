<template>
  <v-button plain @click="open">Click to open the Message Box</v-button>
</template>

<script lang="ts" setup>
import { VButton, VMessage, VMessageBox } from '@veyra-ui/theme-soft-relief'
import type { Action } from 'element-plus'

const open = () => {
  VMessageBox.alert('This is a message', 'Title', {
    // if you want to disable its autofocus
    // autofocus: false,
    confirmButtonText: 'OK',
    callback: (action: Action) => {
      VMessage({
        type: 'info',
        message: `action: ${action}`,
      })
    },
  })
}
</script>
