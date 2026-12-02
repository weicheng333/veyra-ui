<template>
  <v-watermark
    :width="130"
    :height="30"
    image="https://element-plus.org/images/element-plus-logo.svg"
  >
    <div style="height: 500px" />
  </v-watermark>
</template>

<script setup lang="ts">
import { VWatermark } from '@veyra-ui/theme-soft-relief'
</script>
