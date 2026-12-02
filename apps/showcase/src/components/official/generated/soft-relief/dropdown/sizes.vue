<template>
  <v-dropdown size="large" split-button type="primary">
    Large
    <template #dropdown>
      <v-dropdown-menu>
        <v-dropdown-item>Action 1</v-dropdown-item>
        <v-dropdown-item>Action 2</v-dropdown-item>
        <v-dropdown-item>Action 3</v-dropdown-item>
        <v-dropdown-item>Action 4</v-dropdown-item>
      </v-dropdown-menu>
    </template>
  </v-dropdown>

  <v-dropdown split-button type="primary">
    Default
    <template #dropdown>
      <v-dropdown-menu>
        <v-dropdown-item>Action 1</v-dropdown-item>
        <v-dropdown-item>Action 2</v-dropdown-item>
        <v-dropdown-item>Action 3</v-dropdown-item>
        <v-dropdown-item>Action 4</v-dropdown-item>
      </v-dropdown-menu>
    </template>
  </v-dropdown>

  <v-dropdown size="small" split-button type="primary">
    Small
    <template #dropdown>
      <v-dropdown-menu>
        <v-dropdown-item>Action 1</v-dropdown-item>
        <v-dropdown-item>Action 2</v-dropdown-item>
        <v-dropdown-item>Action 3</v-dropdown-item>
        <v-dropdown-item>Action 4</v-dropdown-item>
      </v-dropdown-menu>
    </template>
  </v-dropdown>
</template>

<style scoped>
.example-showcase .el-dropdown + .el-dropdown {
  margin-left: 15px;
}
</style>

<script setup lang="ts">
import { VDropdown, VDropdownItem, VDropdownMenu } from '@veyra-ui/theme-soft-relief'
</script>
