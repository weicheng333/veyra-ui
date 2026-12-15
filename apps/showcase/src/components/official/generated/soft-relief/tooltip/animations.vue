<template>
  <v-tooltip content="I am an el-tooltip" transition="slide-fade">
    <v-button>trigger me</v-button>
  </v-tooltip>
</template>

<script lang="ts" setup>
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.8s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from, .slide-fade-leave-to {
  transform: translateX(120px);
  opacity: 0;
}
</style>
