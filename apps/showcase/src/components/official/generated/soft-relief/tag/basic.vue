<template>
  <div class="flex gap-2">
    <v-tag type="primary">Tag 1</v-tag>
    <v-tag type="success">Tag 2</v-tag>
    <v-tag type="info">Tag 3</v-tag>
    <v-tag type="warning">Tag 4</v-tag>
    <v-tag type="danger">Tag 5</v-tag>
  </div>
</template>

<script setup lang="ts">
import { VTag } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.gap-2 { gap: 8px; }
</style>
