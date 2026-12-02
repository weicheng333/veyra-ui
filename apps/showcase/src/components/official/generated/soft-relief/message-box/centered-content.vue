<template>
  <v-button plain @click="open">Click to open Message Box</v-button>
</template>

<script lang="ts" setup>
import { VButton, VMessage, VMessageBox } from '@veyra-ui/theme-soft-relief'
const open = () => {
  VMessageBox.confirm(
    'proxy will permanently delete the file. Continue?',
    'Warning',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
      center: true,
    }
  )
    .then(() => {
      VMessage({
        type: 'success',
        message: 'Delete completed',
      })
    })
    .catch(() => {
      VMessage({
        type: 'info',
        message: 'Delete canceled',
      })
    })
}
</script>
