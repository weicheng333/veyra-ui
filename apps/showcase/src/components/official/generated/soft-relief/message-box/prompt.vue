<template>
  <v-button plain @click="open">Click to open Message Box</v-button>
</template>

<script lang="ts" setup>
import { VButton, VMessage, VMessageBox } from '@veyra-ui/theme-soft-relief'
const open = () => {
  VMessageBox.prompt('Please input your e-mail', 'Tip', {
    confirmButtonText: 'OK',
    cancelButtonText: 'Cancel',
    inputPattern:
      /[\w!#$%&'*+/=?^_`{|}~-]+(?:\.[\w!#$%&'*+/=?^_`{|}~-]+)*@(?:[\w](?:[\w-]*[\w])?\.)+[\w](?:[\w-]*[\w])?/,
    inputErrorMessage: 'Invalid Email',
  })
    .then(({ value }) => {
      VMessage({
        type: 'success',
        message: `Your email is:${value}`,
      })
    })
    .catch(() => {
      VMessage({
        type: 'info',
        message: 'Input canceled',
      })
    })
}
</script>
