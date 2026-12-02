<template>
  <v-button plain @click="dialogVisible = true">
    Click to open the Dialog
  </v-button>

  <v-dialog
    v-model="dialogVisible"
    title="Tips"
    width="500"
    :before-close="handleClose"
  >
    <span>This is a message</span>
    <template #footer>
      <div class="dialog-footer">
        <v-button @click="dialogVisible = false">Cancel</v-button>
        <v-button type="primary" @click="dialogVisible = false">
          Confirm
        </v-button>
      </div>
    </template>
  </v-dialog>
</template>

<script lang="ts" setup>
import { VButton, VDialog, VMessageBox } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'


const dialogVisible = ref(false)

const handleClose = (done: () => void) => {
  VMessageBox.confirm('Are you sure to close this dialog?')
    .then(() => {
      done()
    })
    .catch(() => {
      // catch error
    })
}
</script>
