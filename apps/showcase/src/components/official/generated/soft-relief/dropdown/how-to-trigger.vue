<template>
  <v-row class="block-col-2">
    <v-col :span="8">
      <span class="demonstration">hover to trigger</span>
      <v-dropdown>
        <span class="el-dropdown-link">
          Dropdown List<v-icon class="el-icon--right"><arrow-down /></v-icon>
        </span>
        <template #dropdown>
          <v-dropdown-menu>
            <v-dropdown-item :icon="Plus">Action 1</v-dropdown-item>
            <v-dropdown-item :icon="CirclePlusFilled">
              Action 2
            </v-dropdown-item>
            <v-dropdown-item :icon="CirclePlus">Action 3</v-dropdown-item>
            <v-dropdown-item :icon="Check">Action 4</v-dropdown-item>
            <v-dropdown-item :icon="CircleCheck">Action 5</v-dropdown-item>
          </v-dropdown-menu>
        </template>
      </v-dropdown>
    </v-col>
    <v-col :span="8">
      <span class="demonstration">click to trigger</span>
      <v-dropdown trigger="click">
        <span class="el-dropdown-link">
          Dropdown List<v-icon class="el-icon--right"><arrow-down /></v-icon>
        </span>
        <template #dropdown>
          <v-dropdown-menu>
            <v-dropdown-item :icon="Plus">Action 1</v-dropdown-item>
            <v-dropdown-item :icon="CirclePlusFilled">
              Action 2
            </v-dropdown-item>
            <v-dropdown-item :icon="CirclePlus">Action 3</v-dropdown-item>
            <v-dropdown-item :icon="Check">Action 4</v-dropdown-item>
            <v-dropdown-item :icon="CircleCheck">Action 5</v-dropdown-item>
          </v-dropdown-menu>
        </template>
      </v-dropdown>
    </v-col>
    <v-col :span="8">
      <span class="demonstration">right click to trigger</span>
      <v-dropdown trigger="contextmenu">
        <span class="el-dropdown-link">
          Dropdown List<v-icon class="el-icon--right"><arrow-down /></v-icon>
        </span>
        <template #dropdown>
          <v-dropdown-menu>
            <v-dropdown-item :icon="Plus">Action 1</v-dropdown-item>
            <v-dropdown-item :icon="CirclePlusFilled">
              Action 2
            </v-dropdown-item>
            <v-dropdown-item :icon="CirclePlus">Action 3</v-dropdown-item>
            <v-dropdown-item :icon="Check">Action 4</v-dropdown-item>
            <v-dropdown-item :icon="CircleCheck">Action 5</v-dropdown-item>
          </v-dropdown-menu>
        </template>
      </v-dropdown>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
import { VCol, VDropdown, VDropdownItem, VDropdownMenu, VIcon, VRow } from '@veyra-ui/theme-soft-relief'
import {
  ArrowDown,
  Check,
  CircleCheck,
  CirclePlus,
  CirclePlusFilled,
  Plus,
} from '@element-plus/icons-vue'
</script>

<style scoped>
.block-col-2 .demonstration {
  display: block;
  color: var(--el-text-color-secondary);
  font-size: 14px;
  margin-bottom: 20px;
}

.block-col-2 .el-dropdown-link {
  display: flex;
  align-items: center;
}
</style>
