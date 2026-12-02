<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" plain @click="dialogVisible = true">
      Open a draggable Dialog
    </v-button>
    <v-button class="!ml-0" plain @click="dialogOverflowVisible = true">
      Open a overflow draggable Dialog
    </v-button>
    <v-button class="!ml-0" plain @click="customDraggingVisible = true">
      Open a custom dragging style Dialog
    </v-button>
  </div>

  <v-dialog v-model="dialogVisible" title="Tips" width="500" draggable>
    <span>It's a draggable Dialog</span>
    <template #footer>
      <div class="dialog-footer">
        <v-button @click="dialogVisible = false">Cancel</v-button>
        <v-button type="primary" @click="dialogVisible = false">
          Confirm
        </v-button>
      </div>
    </template>
  </v-dialog>

  <v-dialog
    v-model="dialogOverflowVisible"
    title="Tips"
    width="500"
    draggable
    overflow
  >
    <span>It's a overflow draggable Dialog</span>
    <template #footer>
      <div class="dialog-footer">
        <v-button @click="dialogOverflowVisible = false">Cancel</v-button>
        <v-button type="primary" @click="dialogOverflowVisible = false">
          Confirm
        </v-button>
      </div>
    </template>
  </v-dialog>

  <v-dialog
    v-model="customDraggingVisible"
    class="custom-dragging-style"
    title="Custom Dragging Style"
    width="500"
    draggable
  >
    <span
      >This dialog has custom dragging styles. Try dragging it to see the
      effects!</span
    >
    <template #footer>
      <div class="dialog-footer">
        <v-button @click="customDraggingVisible = false">Cancel</v-button>
        <v-button type="primary" @click="customDraggingVisible = false">
          Confirm
        </v-button>
      </div>
    </template>
  </v-dialog>
</template>

<script lang="ts" setup>
import { VButton, VDialog } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const dialogVisible = ref(false)
const dialogOverflowVisible = ref(false)
const customDraggingVisible = ref(false)
</script>

<style scoped>
:global(.custom-dragging-style.is-dragging) {
  border: 2px dashed var(--el-color-primary);
  opacity: 0.65;
}

.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
