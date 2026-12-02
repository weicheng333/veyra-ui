<template>
  <div>
    <v-link href="https://element-plus.org" target="_blank">default</v-link>
    <v-link type="primary">primary</v-link>
    <v-link type="success">success</v-link>
    <v-link type="warning">warning</v-link>
    <v-link type="danger">danger</v-link>
    <v-link type="info">info</v-link>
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
