<template>
  <v-steps
    class="mb-4"
    style="max-width: 600px"
    :space="200"
    :active="1"
    simple
  >
    <v-step title="Step 1" :icon="Edit" />
    <v-step title="Step 2" :icon="UploadFilled" />
    <v-step title="Step 3" :icon="Picture" />
  </v-steps>

  <v-steps style="max-width: 600px" :active="1" finish-status="success" simple>
    <v-step title="Step 1" />
    <v-step title="Step 2" />
    <v-step title="Step 3" />
  </v-steps>
</template>

<script lang="ts" setup>
import { VStep, VSteps } from '@veyra-ui/theme-soft-relief'
import { Edit, Picture, UploadFilled } from '@element-plus/icons-vue'
</script>

<style scoped>
.mb-4 { margin-block-end: 16px; }
</style>
