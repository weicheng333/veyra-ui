<template>
  <v-tooltip
    :disabled="disabled"
    content="click to close tooltip function"
    placement="bottom"
    effect="light"
  >
    <v-button @click="disabled = !disabled">
      click to {{ disabled ? 'active' : 'close' }} tooltip function
    </v-button>
  </v-tooltip>
</template>

<script lang="ts" setup>
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const disabled = ref(false)
</script>
