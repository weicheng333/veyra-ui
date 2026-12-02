<template>
  <v-button plain @click="dialogVisible = true">
    Open the modal Dialog
  </v-button>

  <v-dialog v-model="dialogVisible" :modal="false" modal-penetrable>
    <span>It's a modal Dialog</span>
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
import { VButton, VDialog } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const dialogVisible = ref(false)
</script>
