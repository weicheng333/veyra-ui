<template>
  <v-menu
    ellipsis
    class="el-menu-popper-demo"
    mode="horizontal"
    :popper-offset="16"
    style="max-width: 600px"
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
    <v-sub-menu index="3" :popper-offset="8">
      <template #title>Override Popper Offset</template>
      <v-menu-item index="3-1">item one</v-menu-item>
      <v-menu-item index="3-2">item two</v-menu-item>
      <v-menu-item index="3-3">item three</v-menu-item>
      <v-sub-menu index="3-4" :popper-offset="20">
        <template #title>override child</template>
        <v-menu-item index="3-4-1">item one</v-menu-item>
        <v-menu-item index="3-4-2">item two</v-menu-item>
        <v-menu-item index="3-4-3">item three</v-menu-item>
      </v-sub-menu>
    </v-sub-menu>
    <v-menu-item index="4" disabled>Info</v-menu-item>
    <v-menu-item index="5">Orders</v-menu-item>
  </v-menu>
</template>

<script lang="ts" setup>
import { VMenu, VMenuItem, VSubMenu } from '@veyra-ui/theme-soft-relief'
</script>
