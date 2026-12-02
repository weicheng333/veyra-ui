<template>
  <div>
    <v-button type="primary" :icon="Edit" />
    <v-button type="primary" :icon="Share" />
    <v-button type="primary" :icon="Delete" />
    <v-button type="primary" :icon="Search">Search</v-button>
    <v-button type="primary">
      Upload<v-icon class="el-icon--right"><Upload /></v-icon>
    </v-button>
  </div>
</template>

<script setup lang="ts">
import { VButton, VIcon } from '@veyra-ui/theme-soft-relief'
import { Delete, Edit, Search, Share, Upload } from '@element-plus/icons-vue'
</script>
