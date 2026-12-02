<template>
  <v-page-header icon="">
    <template #content>
      <div class="flex items-center">
        <v-avatar
          :size="32"
          class="mr-3"
          src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
        />
        <span class="text-large font-600 mr-3"> Title </span>
        <span class="text-sm mr-2" style="color: var(--el-text-color-regular)">
          Sub title
        </span>
        <v-tag>Default</v-tag>
      </div>
    </template>
    <template #extra>
      <div class="flex items-center">
        <v-button>Print</v-button>
        <v-button type="primary" class="ml-2">Edit</v-button>
      </div>
    </template>
  </v-page-header>
</template>

<script setup lang="ts">
import { VAvatar, VButton, VPageHeader, VTag } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.items-center { align-items: center; }
.ml-2 { margin-inline-start: 8px; }
.mr-2 { margin-inline-end: 8px; }
.mr-3 { margin-inline-end: 12px; }
.font-600 { font-weight: 600; }
.text-sm { font-size: 14px; line-height: 20px; }
.text-large { font-size: 16px; }
</style>
