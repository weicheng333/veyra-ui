<template>
  <v-steps
    style="max-width: 600px"
    :space="200"
    :active="1"
    finish-status="success"
  >
    <v-step title="Done" />
    <v-step title="Processing" />
    <v-step title="Step 3" />
  </v-steps>
</template>

<script setup lang="ts">
import { VStep, VSteps } from '@veyra-ui/theme-soft-relief'
</script>
