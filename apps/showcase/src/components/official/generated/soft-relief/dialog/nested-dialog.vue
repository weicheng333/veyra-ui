<template>
  <v-button plain @click="outerVisible = true">
    Open the outer Dialog
  </v-button>

  <v-dialog v-model="outerVisible" title="Outer Dialog" width="800">
    <span>This is the outer Dialog</span>
    <v-dialog
      v-model="innerVisible"
      width="500"
      title="Inner Dialog"
      append-to-body
    >
      <span>This is the inner Dialog</span>
    </v-dialog>
    <template #footer>
      <div class="dialog-footer">
        <v-button @click="outerVisible = false">Cancel</v-button>
        <v-button type="primary" @click="innerVisible = true">
          Open the inner Dialog
        </v-button>
      </div>
    </template>
  </v-dialog>
</template>

<script lang="ts" setup>
import { VButton, VDialog } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const outerVisible = ref(false)
const innerVisible = ref(false)
</script>
