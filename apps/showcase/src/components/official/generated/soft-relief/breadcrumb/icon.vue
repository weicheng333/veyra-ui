<template>
  <v-breadcrumb :separator-icon="ArrowRight">
    <v-breadcrumb-item :to="{ path: '/' }">homepage</v-breadcrumb-item>
    <v-breadcrumb-item>promotion management</v-breadcrumb-item>
    <v-breadcrumb-item>promotion list</v-breadcrumb-item>
    <v-breadcrumb-item>promotion detail</v-breadcrumb-item>
  </v-breadcrumb>
</template>

<script lang="ts" setup>
import { VBreadcrumb, VBreadcrumbItem } from '@veyra-ui/theme-soft-relief'
import { ArrowRight } from '@element-plus/icons-vue'
</script>
