<template>
  <v-tooltip :visible="visible">
    <template #content>
      <span>Content</span>
    </template>
    <v-button @mouseenter="visible = true" @mouseleave="visible = false">
      Hover me
    </v-button>
  </v-tooltip>
</template>

<script setup lang="ts">
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const visible = ref(false)
</script>
