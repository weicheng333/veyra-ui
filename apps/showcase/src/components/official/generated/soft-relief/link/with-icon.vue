<template>
  <div>
    <v-link :icon="Edit">Edit</v-link>
    <v-link>
      Check<v-icon class="el-icon--right"><icon-view /></v-icon>
    </v-link>
  </div>
</template>

<script setup lang="ts">
import { VIcon, VLink } from '@veyra-ui/theme-soft-relief'
import { Edit, View as IconView } from '@element-plus/icons-vue'
</script>

<style scoped>
.el-link {
  margin-right: 8px;
}
</style>
