<template>
  <v-container class="layout-container-demo" style="height: 500px">
    <v-aside width="200px">
      <v-scrollbar>
        <v-menu :default-openeds="['1', '3']">
          <v-sub-menu index="1">
            <template #title>
              <v-icon><message /></v-icon>Navigator One
            </template>
            <v-menu-item-group>
              <template #title>Group 1</template>
              <v-menu-item index="1-1">Option 1</v-menu-item>
              <v-menu-item index="1-2">Option 2</v-menu-item>
            </v-menu-item-group>
            <v-menu-item-group title="Group 2">
              <v-menu-item index="1-3">Option 3</v-menu-item>
            </v-menu-item-group>
            <v-sub-menu index="1-4">
              <template #title>Option4</template>
              <v-menu-item index="1-4-1">Option 4-1</v-menu-item>
            </v-sub-menu>
          </v-sub-menu>
          <v-sub-menu index="2">
            <template #title>
              <v-icon><icon-menu /></v-icon>Navigator Two
            </template>
            <v-menu-item-group>
              <template #title>Group 1</template>
              <v-menu-item index="2-1">Option 1</v-menu-item>
              <v-menu-item index="2-2">Option 2</v-menu-item>
            </v-menu-item-group>
            <v-menu-item-group title="Group 2">
              <v-menu-item index="2-3">Option 3</v-menu-item>
            </v-menu-item-group>
            <v-sub-menu index="2-4">
              <template #title>Option 4</template>
              <v-menu-item index="2-4-1">Option 4-1</v-menu-item>
            </v-sub-menu>
          </v-sub-menu>
          <v-sub-menu index="3">
            <template #title>
              <v-icon><setting /></v-icon>Navigator Three
            </template>
            <v-menu-item-group>
              <template #title>Group 1</template>
              <v-menu-item index="3-1">Option 1</v-menu-item>
              <v-menu-item index="3-2">Option 2</v-menu-item>
            </v-menu-item-group>
            <v-menu-item-group title="Group 2">
              <v-menu-item index="3-3">Option 3</v-menu-item>
            </v-menu-item-group>
            <v-sub-menu index="3-4">
              <template #title>Option 4</template>
              <v-menu-item index="3-4-1">Option 4-1</v-menu-item>
            </v-sub-menu>
          </v-sub-menu>
        </v-menu>
      </v-scrollbar>
    </v-aside>

    <v-container>
      <v-header style="text-align: right; font-size: 12px">
        <div class="toolbar">
          <v-dropdown>
            <v-icon style="margin-right: 8px; margin-top: 1px">
              <setting />
            </v-icon>
            <template #dropdown>
              <v-dropdown-menu>
                <v-dropdown-item>View</v-dropdown-item>
                <v-dropdown-item>Add</v-dropdown-item>
                <v-dropdown-item>Delete</v-dropdown-item>
              </v-dropdown-menu>
            </template>
          </v-dropdown>
          <span>Tom</span>
        </div>
      </v-header>

      <v-main>
        <v-scrollbar>
          <v-table :data="tableData">
            <v-table-column prop="date" label="Date" width="140" />
            <v-table-column prop="name" label="Name" width="120" />
            <v-table-column prop="address" label="Address" />
          </v-table>
        </v-scrollbar>
      </v-main>
    </v-container>
  </v-container>
</template>

<script lang="ts" setup>
import { VAside, VContainer, VDropdown, VDropdownItem, VDropdownMenu, VHeader, VIcon, VMain, VMenu, VMenuItem, VMenuItemGroup, VScrollbar, VSubMenu, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { Menu as IconMenu, Message, Setting } from '@element-plus/icons-vue'

const item = {
  date: '2016-05-02',
  name: 'Tom',
  address: 'No. 189, Grove St, Los Angeles',
}
const tableData = ref(Array.from({ length: 20 }).fill(item))
</script>

<style scoped>
.layout-container-demo .el-header {
  position: relative;
  background-color: var(--el-color-primary-light-7);
  color: var(--el-text-color-primary);
}
.layout-container-demo .el-aside {
  color: var(--el-text-color-primary);
  background: var(--el-color-primary-light-8);
}
.layout-container-demo .el-menu {
  border-right: none;
}
.layout-container-demo .el-main {
  padding: 0;
}
.layout-container-demo .toolbar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  right: 20px;
}

.common-layout :deep(.el-header),
.common-layout :deep(.el-footer),
.common-layout :deep(.el-main),
.common-layout :deep(.el-aside) {
  display: flex;
  justify-content: center;
  align-items: center;
}
.common-layout :deep(.el-header),
.common-layout :deep(.el-footer) {
  background-color: var(--el-color-primary-light-7);
  color: var(--el-text-color-primary);
  text-align: center;
}
.common-layout :deep(.el-aside) {
  background-color: var(--el-color-primary-light-8);
  color: var(--el-text-color-primary);
  text-align: center;
}
.common-layout :deep(.el-main) {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-text-color-primary);
  text-align: center;
  height: 150px;
}
</style>
