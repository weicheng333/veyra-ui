<template>
  <v-button plain @click="centerDialogVisible = true">
    Click to open the Dialog
  </v-button>

  <v-dialog v-model="centerDialogVisible" title="Warning" width="500" center>
    <span>
      It should be noted that the content will not be aligned in center by
      default
    </span>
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
