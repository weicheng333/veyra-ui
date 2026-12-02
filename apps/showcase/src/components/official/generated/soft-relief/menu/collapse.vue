<template>
  <v-radio-group v-model="isCollapse" style="margin-bottom: 20px">
    <v-radio-button :value="false">expand</v-radio-button>
    <v-radio-button :value="true">collapse</v-radio-button>
  </v-radio-group>
  <v-menu
    default-active="2"
    class="el-menu-vertical-demo"
    :collapse="isCollapse"
    @open="handleOpen"
    @close="handleClose"
  >
    <v-sub-menu index="1">
      <template #title>
        <v-icon><location /></v-icon>
        <span>Navigator One</span>
      </template>
      <v-menu-item-group>
        <template #title><span>Group One</span></template>
        <v-menu-item index="1-1">item one</v-menu-item>
        <v-menu-item index="1-2">item two</v-menu-item>
      </v-menu-item-group>
      <v-menu-item-group title="Group Two">
        <v-menu-item index="1-3">item three</v-menu-item>
      </v-menu-item-group>
      <v-sub-menu index="1-4">
        <template #title><span>item four</span></template>
        <v-menu-item index="1-4-1">item one</v-menu-item>
      </v-sub-menu>
    </v-sub-menu>
    <v-menu-item index="2">
      <v-icon><icon-menu /></v-icon>
      <template #title>Navigator Two</template>
    </v-menu-item>
    <v-menu-item index="3" disabled>
      <v-icon><document /></v-icon>
      <template #title>Navigator Three</template>
    </v-menu-item>
    <v-menu-item index="4">
      <v-icon><setting /></v-icon>
      <template #title>Navigator Four</template>
    </v-menu-item>
  </v-menu>
</template>

<script lang="ts" setup>
import { VIcon, VMenu, VMenuItem, VMenuItemGroup, VRadioButton, VRadioGroup, VSubMenu } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import {
  Document,
  Menu as IconMenu,
  Location,
  Setting,
} from '@element-plus/icons-vue'

const isCollapse = ref(true)
const handleOpen = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
}
const handleClose = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
}
</script>

<style scoped>

:deep(.el-menu-vertical-demo:not(.el-menu--collapse)) {
  width: 200px;
  min-height: 400px;
}
</style>
