<template>
  <v-popover :visible="visible" placement="top" :width="180">
    <p>Are you sure to delete this?</p>
    <div style="text-align: right; margin: 0">
      <v-button size="small" text @click="visible = false">cancel</v-button>
      <v-button size="small" type="primary" @click="visible = false">
        confirm
      </v-button>
    </div>
    <template #reference>
      <v-button @click="visible = true">Delete</v-button>
    </template>
  </v-popover>
</template>

<script lang="ts" setup>
import { VButton, VPopover } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const visible = ref(false)
</script>
