<template>
  <v-steps style="max-width: 600px" :active="active" finish-status="success">
    <v-step title="Step 1" />
    <v-step title="Step 2" />
    <v-step title="Step 3" />
  </v-steps>

  <v-button style="margin-top: 12px" @click="next">Next step</v-button>
</template>

<script lang="ts" setup>
import { VButton, VStep, VSteps } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const active = ref(0)

const next = () => {
  if (active.value++ > 2) active.value = 0
}
</script>
