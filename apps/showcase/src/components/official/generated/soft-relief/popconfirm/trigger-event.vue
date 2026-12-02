<template>
  <v-popconfirm
    confirm-button-text="Yes"
    cancel-button-text="No"
    :icon="InfoFilled"
    icon-color="#626AEF"
    title="Are you sure to delete this?"
    @confirm="confirmEvent"
    @cancel="cancelEvent"
  >
    <template #reference>
      <v-button>Delete</v-button>
    </template>
  </v-popconfirm>
</template>

<script setup lang="ts">
import { VButton, VPopconfirm } from '@veyra-ui/theme-soft-relief'
import { InfoFilled } from '@element-plus/icons-vue'

const confirmEvent = () => {
  console.log('confirm!')
}
const cancelEvent = () => {
  console.log('cancel!')
}
</script>
