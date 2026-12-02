<template>
  <v-page-header>
    <template #breadcrumb>
      <v-breadcrumb separator="/">
        <v-breadcrumb-item :to="{ path: './page-header.html' }">
          homepage
        </v-breadcrumb-item>
        <v-breadcrumb-item
          ><a href="./page-header.html">route 1</a></v-breadcrumb-item
        >
        <v-breadcrumb-item>route 2</v-breadcrumb-item>
      </v-breadcrumb>
    </template>
    <template #content>
      <span class="text-large font-600 mr-3"> Title </span>
    </template>
  </v-page-header>
</template>

<script setup lang="ts">
import { VBreadcrumb, VBreadcrumbItem, VPageHeader } from '@veyra-ui/theme-soft-relief'
</script>

<style scoped>
.mr-3 { margin-inline-end: 12px; }
.font-600 { font-weight: 600; }
.text-large { font-size: 16px; }
</style>
