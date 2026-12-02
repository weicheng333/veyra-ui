<template>
  <v-button plain @click="open"> Use HTML String </v-button>
</template>

<script lang="ts" setup>
import { VButton, VNotification } from '@veyra-ui/theme-soft-relief'
const open = () => {
  VNotification({
    title: 'HTML String',
    dangerouslyUseHTMLString: true,
    message: '<strong>This is <i>HTML</i> string</strong>',
  })
}
</script>
