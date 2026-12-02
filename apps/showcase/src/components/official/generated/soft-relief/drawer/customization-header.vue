<template>
  <v-button @click="visible = true">
    Open Drawer with customized header
  </v-button>
  <v-drawer v-model="visible" :show-close="false">
    <template #header="{ close, titleId, titleClass }">
      <h4 :id="titleId" :class="titleClass">This is a custom header!</h4>
      <v-button type="danger" @click="close">
        <v-icon class="el-icon--left"><CircleCloseFilled /></v-icon>
        Close
      </v-button>
    </template>
    This is drawer content.
  </v-drawer>
</template>

<script lang="ts" setup>
import { VButton, VDrawer, VIcon } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { CircleCloseFilled } from '@element-plus/icons-vue'

const visible = ref(false)
</script>
