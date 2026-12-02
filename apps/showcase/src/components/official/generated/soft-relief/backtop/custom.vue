<template>
  Scroll down to see the bottom-right button.
  <v-backtop :bottom="100">
    <div
      style="
        height: 100%;
        width: 100%;
        background-color: var(--el-bg-color-overlay);
        box-shadow: var(--el-box-shadow-lighter);
        text-align: center;
        line-height: 40px;
        color: #1989fa;
      "
    >
      UP
    </div>
  </v-backtop>
</template>

<script setup lang="ts">
import { VBacktop } from '@veyra-ui/theme-soft-relief'
</script>
