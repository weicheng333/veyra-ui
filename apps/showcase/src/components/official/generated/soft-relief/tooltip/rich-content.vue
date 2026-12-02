<template>
  <v-tooltip placement="top">
    <template #content> multiple lines<br />second line </template>
    <v-button>Top center</v-button>
  </v-tooltip>
</template>

<script setup lang="ts">
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
</script>
