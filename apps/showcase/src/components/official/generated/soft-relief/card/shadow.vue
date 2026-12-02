<template>
  <div class="flex flex-wrap gap-4">
    <v-card style="width: 480px" shadow="always">Always</v-card>
    <v-card style="width: 480px" shadow="hover">Hover</v-card>
    <v-card style="width: 480px" shadow="never">Never</v-card>
  </div>
</template>

<script setup lang="ts">
import { VCard } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-4 { gap: 16px; }
</style>
