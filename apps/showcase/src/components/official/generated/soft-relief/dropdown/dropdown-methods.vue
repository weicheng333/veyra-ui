<template>
  <div style="font-size: 14px">
    <p>open(close) the Dropdown list2 will close(open) the Dropdown List1.</p>
  </div>
  <div style="margin: 15px">
    <v-button @click="showClick">show</v-button>
  </div>
  <v-dropdown ref="dropdown1" trigger="contextmenu" style="margin-right: 30px">
    <span class="el-dropdown-link"> Dropdown List1 </span>
    <template #dropdown>
      <v-dropdown-menu>
        <v-dropdown-item>Action 1</v-dropdown-item>
        <v-dropdown-item>Action 2</v-dropdown-item>
        <v-dropdown-item>Action 3</v-dropdown-item>
        <v-dropdown-item disabled>Action 4</v-dropdown-item>
        <v-dropdown-item divided>Action 5</v-dropdown-item>
      </v-dropdown-menu>
    </template>
  </v-dropdown>

  <v-dropdown trigger="contextmenu" @visible-change="handleVisible2">
    <span class="el-dropdown-link"> Dropdown List2 </span>
    <template #dropdown>
      <v-dropdown-menu>
        <v-dropdown-item>Action 1</v-dropdown-item>
        <v-dropdown-item>Action 2</v-dropdown-item>
        <v-dropdown-item>Action 3</v-dropdown-item>
        <v-dropdown-item disabled>Action 4</v-dropdown-item>
        <v-dropdown-item divided>Action 5</v-dropdown-item>
      </v-dropdown-menu>
    </template>
  </v-dropdown>
</template>

<script setup lang="ts">
import { VButton, VDropdown, VDropdownItem, VDropdownMenu } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { DropdownInstance } from 'element-plus'

const dropdown1 = ref<DropdownInstance>()
function handleVisible2(visible: any) {
  if (!dropdown1.value) return
  if (visible) {
    dropdown1.value.handleClose()
  } else {
    dropdown1.value.handleOpen()
  }
}
function showClick() {
  if (!dropdown1.value) return
  dropdown1.value.handleOpen()
}
</script>

<style scoped>
.example-showcase .el-dropdown-link {
  cursor: pointer;
  color: var(--el-color-primary);
  display: flex;
  align-items: center;
}
</style>
