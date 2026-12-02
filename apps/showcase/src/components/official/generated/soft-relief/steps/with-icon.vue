<template>
  <v-steps style="max-width: 600px" :active="1">
    <v-step title="Step 1" :icon="Edit" />
    <v-step title="Step 2" :icon="Upload" />
    <v-step title="Step 3" :icon="Picture" />
  </v-steps>
</template>

<script lang="ts" setup>
import { VStep, VSteps } from '@veyra-ui/theme-soft-relief'
import { Edit, Picture, Upload } from '@element-plus/icons-vue'
</script>
