<template>
  <v-button :plain="true" @click="openHTML">Use HTML string</v-button>
</template>

<script lang="ts" setup>
import { VButton, VMessage } from '@veyra-ui/theme-soft-relief'
const openHTML = () => {
  VMessage({
    dangerouslyUseHTMLString: true,
    message: '<strong>This is <i>HTML</i> string</strong>',
  })
}
</script>
