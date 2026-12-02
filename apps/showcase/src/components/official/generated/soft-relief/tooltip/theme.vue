<template>
  <v-tooltip content="Top center" placement="top">
    <v-button>Dark</v-button>
  </v-tooltip>
  <v-tooltip content="Bottom center" placement="bottom" effect="light">
    <v-button>Light</v-button>
  </v-tooltip>

  <v-tooltip content="Bottom center" effect="customized">
    <v-button>Customized theme</v-button>
  </v-tooltip>
</template>

<style scoped>

:deep(.el-popper.is-customized) {
  /* Set padding to ensure the height is 32px */
  padding: 6px 12px;
  background: linear-gradient(90deg, rgb(159, 229, 151), rgb(204, 229, 129));
}
:deep(.el-popper.is-customized .el-popper__arrow::before) {
  background: linear-gradient(45deg, #b2e68d, #bce689);
  right: 0;
}
</style>

<script setup lang="ts">
import { VButton, VTooltip } from '@veyra-ui/theme-soft-relief'
</script>
