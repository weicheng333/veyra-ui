<template>
  <v-input-tag v-model="input" clearable placeholder="Please input">
    <template #prefix>
      <v-icon><ElementPlus /></v-icon>
    </template>
    <template #suffix>
      <v-icon><Search /></v-icon>
    </template>
  </v-input-tag>
</template>

<script lang="ts" setup>
import { VIcon, VInputTag } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { ElementPlus, Search } from '@element-plus/icons-vue'

const input = ref<string[]>()
</script>
