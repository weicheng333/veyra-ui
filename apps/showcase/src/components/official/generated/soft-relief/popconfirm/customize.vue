<template>
  <v-popconfirm
    width="220"
    :icon="InfoFilled"
    icon-color="#626AEF"
    title="Are you sure to delete this?"
    @cancel="onCancel"
  >
    <template #reference>
      <v-button>Delete</v-button>
    </template>
    <template #actions="{ confirm, cancel }">
      <v-button size="small" @click="cancel">No!</v-button>
      <v-button
        type="danger"
        size="small"
        :disabled="!clicked"
        @click="confirm"
      >
        Yes?
      </v-button>
    </template>
  </v-popconfirm>
</template>

<script setup lang="ts">
import { VButton, VPopconfirm } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { InfoFilled } from '@element-plus/icons-vue'

const clicked = ref(false)
function onCancel() {
  clicked.value = true
}
</script>
