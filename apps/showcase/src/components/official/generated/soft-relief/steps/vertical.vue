<template>
  <div style="height: 300px; max-width: 600px">
    <v-steps direction="vertical" :active="1">
      <v-step title="Step 1" />
      <v-step title="Step 2" />
      <v-step title="Step 3" />
    </v-steps>
  </div>
</template>

<script setup lang="ts">
import { VStep, VSteps } from '@veyra-ui/theme-soft-relief'
</script>
