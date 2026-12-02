<template>
  <p>Basic link button</p>
  <div class="mb-4">
    <v-button
      v-for="button in buttons"
      :key="button.text"
      :type="button.type"
      link
    >
      {{ button.text }}
    </v-button>
  </div>

  <p>Disabled link button</p>
  <div>
    <v-button
      v-for="button in buttons"
      :key="button.text"
      :type="button.type"
      link
      disabled
    >
      {{ button.text }}
    </v-button>
  </div>
</template>

<script setup lang="ts">
import { VButton } from '@veyra-ui/theme-soft-relief'
const buttons = [
  { type: '', text: 'plain' },
  { type: 'primary', text: 'primary' },
  { type: 'success', text: 'success' },
  { type: 'info', text: 'info' },
  { type: 'warning', text: 'warning' },
  { type: 'danger', text: 'danger' },
] as const
</script>

<style scoped>
.mb-4 { margin-block-end: 16px; }
</style>
