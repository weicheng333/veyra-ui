<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" plain @click="open">
      Open a draggable Message Box
    </v-button>
    <v-button class="!ml-0" plain @click="open2">
      Open a overflow draggable Message Box
    </v-button>
    <v-button class="!ml-0" plain @click="open3">
      Open a custom dragging style Message Box
    </v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VMessage, VMessageBox } from '@veyra-ui/theme-soft-relief'
const open = () => {
  VMessageBox.confirm(
    'proxy will permanently delete the file. Continue?',
    'Warning',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
      draggable: true,
    }
  )
    .then(() => {
      VMessage({
        type: 'success',
        message: 'Delete completed',
      })
    })
    .catch(() => {
      VMessage({
        type: 'info',
        message: 'Delete canceled',
      })
    })
}

const open2 = () => {
  VMessageBox.confirm(
    'proxy will permanently delete the file. Continue?',
    'Warning',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
      draggable: true,
      overflow: true,
    }
  )
    .then(() => {
      VMessage({
        type: 'success',
        message: 'Delete completed',
      })
    })
    .catch(() => {
      VMessage({
        type: 'info',
        message: 'Delete canceled',
      })
    })
}

const open3 = () => {
  VMessageBox.confirm(
    'This message box has custom dragging styles. Try dragging it to see the effects!',
    'Custom Dragging Style',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'info',
      draggable: true,
      customClass: 'custom-dragging-message-box',
    }
  )
    .then(() => {
      VMessage({
        type: 'success',
        message: 'Action completed',
      })
    })
    .catch(() => {
      VMessage({
        type: 'info',
        message: 'Action canceled',
      })
    })
}
</script>

<style scoped>
:deep(.custom-dragging-message-box.is-dragging) {
  border: 2px dashed var(--el-color-primary);
  opacity: 0.65;
}

.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
