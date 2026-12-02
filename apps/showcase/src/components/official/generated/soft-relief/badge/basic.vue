<template>
  <v-badge :value="12" class="item">
    <v-button>comments</v-button>
  </v-badge>
  <v-badge :value="3" class="item">
    <v-button>replies</v-button>
  </v-badge>
  <v-badge :value="1" class="item" type="primary">
    <v-button>comments</v-button>
  </v-badge>
  <v-badge :value="2" class="item" type="warning">
    <v-button>replies</v-button>
  </v-badge>
  <v-badge :value="1" class="item" color="green">
    <v-button>custom background</v-button>
  </v-badge>
  <v-dropdown trigger="click">
    <span class="el-dropdown-link">
      Click Me
      <v-icon class="el-icon--right"><caret-bottom /></v-icon>
    </span>
    <template #dropdown>
      <v-dropdown-menu>
        <v-dropdown-item class="clearfix">
          comments
          <v-badge class="mark" :value="12" />
        </v-dropdown-item>
        <v-dropdown-item class="clearfix">
          replies
          <v-badge class="mark" :value="3" />
        </v-dropdown-item>
      </v-dropdown-menu>
    </template>
  </v-dropdown>
</template>

<script lang="ts" setup>
import { VBadge, VButton, VDropdown, VDropdownItem, VDropdownMenu, VIcon } from '@veyra-ui/theme-soft-relief'
import { CaretBottom } from '@element-plus/icons-vue'
</script>

<style scoped>
.item {
  margin-top: 10px;
  margin-right: 30px;
}

.el-dropdown {
  margin-top: 1.1rem;
}
</style>
