<template>
  <v-button plain @click="dialogVisible = true">
    Open the event Dialog
  </v-button>

  <v-dialog
    v-model="dialogVisible"
    modal-class="overide-animation"
    :before-close="
      (doneFn) => {
        ;(console.log('before-close'), doneFn())
      }
    "
    @open="console.log('open')"
    @open-auto-focus="console.log('open-auto-focus')"
    @opened="console.log('opened')"
    @close="console.log('close')"
    @close-auto-focus="console.log('close-auto-focus')"
    @closed="console.log('closed')"
  >
    <span>It's a event Dialog</span>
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
