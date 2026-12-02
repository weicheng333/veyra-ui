<template>
  <v-breadcrumb separator="/">
    <v-breadcrumb-item :to="{ path: '/' }">homepage</v-breadcrumb-item>
    <v-breadcrumb-item>
      <a href="/">promotion management</a>
    </v-breadcrumb-item>
    <v-breadcrumb-item>promotion list</v-breadcrumb-item>
    <v-breadcrumb-item>promotion detail</v-breadcrumb-item>
  </v-breadcrumb>
</template>

<script setup lang="ts">
import { VBreadcrumb, VBreadcrumbItem } from '@veyra-ui/theme-soft-relief'
</script>
