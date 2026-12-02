<template>
  <v-tooltip
    content="<span>The content can be <strong>HTML</strong></span>"
    raw-content
  >
    <v-button>hover me</v-button>
  </v-tooltip>
</template>

<script setup lang="ts">
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
</script>
