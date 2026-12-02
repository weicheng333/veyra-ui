<template>
  <v-button-group class="mb-4">
    <v-button type="primary" :icon="ArrowLeft">Previous Page</v-button>
    <v-button type="primary">
      Next Page<v-icon class="el-icon--right"><ArrowRight /></v-icon>
    </v-button>
  </v-button-group>
  <br />
  <v-radio-group v-model="direction" class="mb-2">
    <v-radio value="horizontal">Horizontal</v-radio>
    <v-radio value="vertical">Vertical</v-radio>
  </v-radio-group>
  <br />

  <v-button-group :direction="direction">
    <v-button type="primary" :icon="House" />
    <v-button type="primary" :icon="Operation" />
    <v-button type="primary" :icon="Notification" />
  </v-button-group>
</template>

<script setup lang="ts">
import { VButton, VButtonGroup, VIcon, VRadio, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  House,
  Notification,
  Operation,
} from '@element-plus/icons-vue'

const direction = ref<'horizontal' | 'vertical'>('horizontal')
</script>

<style scoped>
.mb-2 { margin-block-end: 8px; }
.mb-4 { margin-block-end: 16px; }
</style>
