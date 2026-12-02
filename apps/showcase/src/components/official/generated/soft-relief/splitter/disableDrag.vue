<template>
  <v-switch
    v-model="resizable"
    active-text="enable"
    inactive-text="disable"
    inline-prompt
    class="mb-2"
  />
  <div
    style="height: 250px; box-shadow: var(--el-border-color-light) 0px 0px 10px"
  >
    <v-splitter>
      <v-splitter-panel>
        <div class="demo-panel">1</div>
      </v-splitter-panel>
      <v-splitter-panel :resizable="resizable">
        <div class="demo-panel">
          drag {{ resizable ? 'enable' : 'disable' }}
        </div>
      </v-splitter-panel>
      <v-splitter-panel>
        <div class="demo-panel">3</div>
      </v-splitter-panel>
    </v-splitter>
  </div>
</template>

<script setup lang="ts">
import { VSplitter, VSplitterPanel, VSwitch } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const resizable = ref(false)
</script>

<style scoped>
.demo-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.mb-2 { margin-block-end: 8px; }
</style>
