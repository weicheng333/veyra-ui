<template>
  <v-row class="tac">
    <v-col :span="12">
      <h5 class="mb-2">Default colors</h5>
      <v-menu
        default-active="2"
        class="el-menu-vertical-demo"
        @open="handleOpen"
        @close="handleClose"
      >
        <v-sub-menu index="1">
          <template #title>
            <v-icon><location /></v-icon>
            <span>Navigator One</span>
          </template>
          <v-menu-item-group title="Group One">
            <v-menu-item index="1-1">item one</v-menu-item>
            <v-menu-item index="1-2">item two</v-menu-item>
          </v-menu-item-group>
          <v-menu-item-group title="Group Two">
            <v-menu-item index="1-3">item three</v-menu-item>
          </v-menu-item-group>
          <v-sub-menu index="1-4">
            <template #title>item four</template>
            <v-menu-item index="1-4-1">item one</v-menu-item>
          </v-sub-menu>
        </v-sub-menu>
        <v-menu-item index="2">
          <v-icon><icon-menu /></v-icon>
          <span>Navigator Two</span>
        </v-menu-item>
        <v-menu-item index="3" disabled>
          <v-icon><document /></v-icon>
          <span>Navigator Three</span>
        </v-menu-item>
        <v-menu-item index="4">
          <v-icon><setting /></v-icon>
          <span>Navigator Four</span>
        </v-menu-item>
      </v-menu>
    </v-col>
    <v-col :span="12">
      <h5 class="mb-2">Custom colors</h5>
      <v-menu
        active-text-color="#ffd04b"
        background-color="#545c64"
        class="el-menu-vertical-demo"
        default-active="2"
        text-color="#fff"
        @open="handleOpen"
        @close="handleClose"
      >
        <v-sub-menu index="1">
          <template #title>
            <v-icon><location /></v-icon>
            <span>Navigator One</span>
          </template>
          <v-menu-item-group title="Group One">
            <v-menu-item index="1-1">item one</v-menu-item>
            <v-menu-item index="1-2">item two</v-menu-item>
          </v-menu-item-group>
          <v-menu-item-group title="Group Two">
            <v-menu-item index="1-3">item three</v-menu-item>
          </v-menu-item-group>
          <v-sub-menu index="1-4">
            <template #title>item four</template>
            <v-menu-item index="1-4-1">item one</v-menu-item>
          </v-sub-menu>
        </v-sub-menu>
        <v-menu-item index="2">
          <v-icon><icon-menu /></v-icon>
          <span>Navigator Two</span>
        </v-menu-item>
        <v-menu-item index="3" disabled>
          <v-icon><document /></v-icon>
          <span>Navigator Three</span>
        </v-menu-item>
        <v-menu-item index="4">
          <v-icon><setting /></v-icon>
          <span>Navigator Four</span>
        </v-menu-item>
      </v-menu>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
import { VCol, VIcon, VMenu, VMenuItem, VMenuItemGroup, VRow, VSubMenu } from '@veyra-ui/theme-soft-relief'
import {
  Document,
  Menu as IconMenu,
  Location,
  Setting,
} from '@element-plus/icons-vue'

const handleOpen = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
}
const handleClose = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
}
</script>

<style scoped>
.mb-2 { margin-block-end: 8px; }
</style>
