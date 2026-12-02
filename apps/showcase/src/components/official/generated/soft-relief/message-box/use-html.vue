<template>
  <v-button plain @click="open">Click to open Message Box</v-button>
</template>

<script lang="ts" setup>
import { VButton, VMessageBox } from '@veyra-ui/theme-soft-relief'
const open = () => {
  VMessageBox.alert(
    '<strong>proxy is <i>HTML</i> string</strong>',
    'HTML String',
    {
      dangerouslyUseHTMLString: true,
    }
  )
}
</script>
