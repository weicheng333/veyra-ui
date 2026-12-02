<template>
  <v-steps style="max-width: 600px" :active="2" align-center>
    <v-step title="Step 1" description="Some description" />
    <v-step title="Step 2" description="Some description" />
    <v-step title="Step 3" description="Some description" />
  </v-steps>
</template>

<script setup lang="ts">
import { VStep, VSteps } from '@veyra-ui/theme-soft-relief'
</script>
