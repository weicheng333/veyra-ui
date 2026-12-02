<template>
  <v-menu
    :default-active="activeIndex"
    class="el-menu-demo"
    mode="horizontal"
    :ellipsis="false"
    @select="handleSelect"
  >
    <v-menu-item index="0">
      <v-tag type="primary" effect="plain">VEYRUI</v-tag>
    </v-menu-item>
    <v-menu-item index="1">Processing Center</v-menu-item>
    <v-sub-menu index="2">
      <template #title>Workspace</template>
      <v-menu-item index="2-1">item one</v-menu-item>
      <v-menu-item index="2-2">item two</v-menu-item>
      <v-menu-item index="2-3">item three</v-menu-item>
      <v-sub-menu index="2-4">
        <template #title>item four</template>
        <v-menu-item index="2-4-1">item one</v-menu-item>
        <v-menu-item index="2-4-2">item two</v-menu-item>
        <v-menu-item index="2-4-3">item three</v-menu-item>
      </v-sub-menu>
    </v-sub-menu>
  </v-menu>
</template>

<script lang="ts" setup>
import { VMenu, VMenuItem, VSubMenu, VTag } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const activeIndex = ref('1')
const handleSelect = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
}
</script>

<style scoped>
.el-menu--horizontal > .el-menu-item:nth-child(1) {
  margin-right: auto;
}
</style>
