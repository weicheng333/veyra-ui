<template>
  <v-button :plain="true" @click="open">Show message</v-button>
</template>

<script lang="ts" setup>
import { VButton, VMessage } from '@veyra-ui/theme-soft-relief'
const open = () => {
  VMessage({
    message: 'This is a message.',
    grouping: true,
    type: 'success',
  })
}
</script>
