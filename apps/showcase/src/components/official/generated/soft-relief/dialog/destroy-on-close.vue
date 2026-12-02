<template>
  <v-button plain @click="centerDialogVisible = true">
    Click to open Dialog
  </v-button>

  <v-dialog
    v-model="centerDialogVisible"
    title="Notice"
    width="500"
    destroy-on-close
    center
  >
    <span>
      Notice: before the dialog is opened for the first time, this node and the
      one below will not be rendered.
    </span>
    <div>
      <strong>Extra content (Not rendered)</strong>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <v-button @click="centerDialogVisible = false">Cancel</v-button>
        <v-button type="primary" @click="centerDialogVisible = false">
          Confirm
        </v-button>
      </div>
    </template>
  </v-dialog>
</template>

<script lang="ts" setup>
import { VButton, VDialog } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const centerDialogVisible = ref(false)
</script>
