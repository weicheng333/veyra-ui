<template>
  <v-menu
    :default-active="activeIndex"
    class="el-menu-demo"
    mode="horizontal"
    @select="handleSelect"
  >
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
    <v-menu-item index="3" disabled>Info</v-menu-item>
    <v-menu-item index="4">Orders</v-menu-item>
  </v-menu>
  <div class="h-6" />
  <v-menu
    :default-active="activeIndex2"
    class="el-menu-demo"
    mode="horizontal"
    background-color="#545c64"
    text-color="#fff"
    active-text-color="#ffd04b"
    @select="handleSelect"
  >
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
    <v-menu-item index="3" disabled>Info</v-menu-item>
    <v-menu-item index="4">Orders</v-menu-item>
  </v-menu>
</template>

<script lang="ts" setup>
import { VMenu, VMenuItem, VSubMenu } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const activeIndex = ref('1')
const activeIndex2 = ref('1')
const handleSelect = (key: string, keyPath: string[]) => {
  console.log(key, keyPath)
}
</script>

<style scoped>
.h-6 { height: 24px; }
</style>
