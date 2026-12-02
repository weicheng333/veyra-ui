<template>
  <v-space direction="vertical">
    <v-text>
      <v-icon>
        <ElementPlus />
      </v-icon>
      Element-Plus
    </v-text>
    <v-row>
      <v-text>Rate</v-text>
      <v-rate class="ml-1" />
    </v-row>
    <v-text>
      This is text mixed icon
      <v-icon>
        <Bell />
      </v-icon>
      and component
      <v-button>Button</v-button>
    </v-text>
  </v-space>
</template>

<script lang="ts" setup>
import { VButton, VIcon, VRate, VRow, VSpace, VText } from '@veyra-ui/theme-soft-relief'
import { Bell, ElementPlus } from '@element-plus/icons-vue'
</script>

<style scoped>
.ml-1 { margin-inline-start: 4px; }
</style>
