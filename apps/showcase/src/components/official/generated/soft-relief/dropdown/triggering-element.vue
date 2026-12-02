<template>
  <div class="flex flex-wrap items-center">
    <v-dropdown>
      <v-button type="primary">
        Dropdown List<v-icon class="el-icon--right"><arrow-down /></v-icon>
      </v-button>
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>Action 1</v-dropdown-item>
          <v-dropdown-item>Action 2</v-dropdown-item>
          <v-dropdown-item>Action 3</v-dropdown-item>
          <v-dropdown-item>Action 4</v-dropdown-item>
          <v-dropdown-item>Action 5</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
    <v-dropdown split-button type="primary" @click="handleClick">
      Dropdown List
      <template #dropdown>
        <v-dropdown-menu>
          <v-dropdown-item>Action 1</v-dropdown-item>
          <v-dropdown-item>Action 2</v-dropdown-item>
          <v-dropdown-item>Action 3</v-dropdown-item>
          <v-dropdown-item divided>Action 4</v-dropdown-item>
          <v-dropdown-item>Action 5</v-dropdown-item>
        </v-dropdown-menu>
      </template>
    </v-dropdown>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VDropdown, VDropdownItem, VDropdownMenu, VIcon } from '@veyra-ui/theme-soft-relief'
import { ArrowDown } from '@element-plus/icons-vue'

const handleClick = () => {
  // eslint-disable-next-line no-alert
  alert('button click')
}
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

.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.items-center { align-items: center; }
</style>
