<template>
  <v-dropdown :hide-on-click="false">
    <span class="el-dropdown-link">
      Dropdown List<v-icon class="el-icon--right"><arrow-down /></v-icon>
    </span>
    <template #dropdown>
      <v-dropdown-menu>
        <v-dropdown-item>Action 1</v-dropdown-item>
        <v-dropdown-item>Action 2</v-dropdown-item>
        <v-dropdown-item>Action 3</v-dropdown-item>
        <v-dropdown-item disabled>Action 4</v-dropdown-item>
        <v-dropdown-item divided>Action 5</v-dropdown-item>
        <v-dropdown-item divided>Action 6</v-dropdown-item>
      </v-dropdown-menu>
    </template>
  </v-dropdown>
</template>

<script lang="ts" setup>
import { VDropdown, VDropdownItem, VDropdownMenu, VIcon } from '@veyra-ui/theme-soft-relief'
import { ArrowDown } from '@element-plus/icons-vue'
</script>

<style scoped>
.example-showcase .el-dropdown + .el-dropdown {
  margin-left: 15px;
}
.example-showcase .el-dropdown-link {
  cursor: pointer;
  color: var(--el-color-primary);
  display: flex;
  align-items: center;
}
</style>
