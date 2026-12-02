<template>
  <v-button>button</v-button>
  <v-button tag="div" role="button" tabindex="0">div</v-button>
  <v-button
    type="primary"
    tag="a"
    href="https://github.com/element-plus/element-plus"
    target="_blank"
    rel="noopener noreferrer"
  >
    a
  </v-button>
</template>

<script setup lang="ts">
import { VButton } from '@veyra-ui/theme-soft-relief'
</script>
