<template>
  <div
    style="height: 250px; box-shadow: var(--el-border-color-light) 0px 0px 10px"
  >
    <v-splitter layout="vertical">
      <v-splitter-panel>
        <div class="demo-panel">1</div>
      </v-splitter-panel>
      <v-splitter-panel>
        <div class="demo-panel">2</div>
      </v-splitter-panel>
    </v-splitter>
  </div>
</template>

<style scoped>
.demo-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
</style>

<script setup lang="ts">
import { VSplitter, VSplitterPanel } from '@veyra-ui/theme-soft-relief'
</script>
