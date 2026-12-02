<template>
  <v-button plain @click="visible = true">
    Open Dialog with customized header
  </v-button>

  <v-dialog v-model="visible" :show-close="false" width="500">
    <template #header="{ close, titleId, titleClass }">
      <div class="my-header">
        <h4 :id="titleId" :class="titleClass">This is a custom header!</h4>
        <v-button type="danger" @click="close">
          <v-icon class="el-icon--left"><CircleCloseFilled /></v-icon>
          Close
        </v-button>
      </div>
    </template>
    This is dialog content.
  </v-dialog>
</template>

<script lang="ts" setup>
import { VButton, VDialog, VIcon } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { CircleCloseFilled } from '@element-plus/icons-vue'

const visible = ref(false)
</script>

<style scoped>
.my-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 16px;
}
</style>
