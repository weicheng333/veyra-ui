<template>
  <v-popconfirm title="Are you sure to delete this?">
    <template #reference>
      <v-button>Delete</v-button>
    </template>
  </v-popconfirm>
</template>

<script setup lang="ts">
import { VButton, VPopconfirm } from '@veyra-ui/theme-soft-relief'
</script>
