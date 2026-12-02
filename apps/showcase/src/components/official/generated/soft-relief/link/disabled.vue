<template>
  <div>
    <v-link disabled>default</v-link>
    <v-link type="primary" disabled>primary</v-link>
    <v-link type="success" disabled>success</v-link>
    <v-link type="warning" disabled>warning</v-link>
    <v-link type="danger" disabled>danger</v-link>
    <v-link type="info" disabled>info</v-link>
  </div>
</template>

<style scoped>
.el-link {
  margin-right: 8px;
}
</style>

<script setup lang="ts">
import { VLink } from '@veyra-ui/theme-soft-relief'
</script>
