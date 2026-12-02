<template>
  <v-space wrap>
    <div v-for="i in 20" :key="i">
      <v-button text> Text button </v-button>
    </div>
  </v-space>
</template>

<script setup lang="ts">
import { VButton, VSpace } from '@veyra-ui/theme-soft-relief'
</script>
