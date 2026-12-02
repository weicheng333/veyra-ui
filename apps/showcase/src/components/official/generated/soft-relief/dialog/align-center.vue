<template>
  <v-button plain @click="centerDialogVisible = true">
    Click to open the Dialog
  </v-button>

  <v-dialog
    v-model="centerDialogVisible"
    title="Warning"
    width="500"
    align-center
  >
    <span>Open the dialog from the center from the screen</span>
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
