<template>
  <div class="alignment-container">
    <v-space>
      string
      <v-button> button </v-button>
      <v-card>
        <template #header> header </template>
        body
      </v-card>
    </v-space>
  </div>
  <div class="alignment-container">
    <v-space alignment="flex-start">
      string
      <v-button> button </v-button>
      <v-card>
        <template #header> header </template>
        body
      </v-card>
    </v-space>
  </div>
  <div class="alignment-container">
    <v-space alignment="flex-end">
      string
      <v-button> button </v-button>
      <v-card>
        <template #header> header </template>
        body
      </v-card>
    </v-space>
  </div>
</template>

<style scoped>

.alignment-container {
  width: 240px;
  margin-bottom: 20px;
  padding: 8px;
  border: 1px solid var(--el-border-color);
}
</style>

<script setup lang="ts">
import { VButton, VCard, VSpace } from '@veyra-ui/theme-soft-relief'
</script>
