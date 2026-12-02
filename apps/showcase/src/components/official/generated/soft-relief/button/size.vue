<template>
  <div class="flex flex-wrap items-center mb-4">
    <v-button size="large">Large</v-button>
    <v-button>Default</v-button>
    <v-button size="small">Small</v-button>
    <v-button size="large" :icon="Search">Search</v-button>
    <v-button :icon="Search">Search</v-button>
    <v-button size="small" :icon="Search">Search</v-button>
  </div>
  <div class="flex flex-wrap items-center mb-4">
    <v-button size="large" round>Large</v-button>
    <v-button round>Default</v-button>
    <v-button size="small" round>Small</v-button>
    <v-button size="large" :icon="Search" round>Search</v-button>
    <v-button :icon="Search" round>Search</v-button>
    <v-button size="small" :icon="Search" round>Search</v-button>
  </div>
  <div class="flex flex-wrap items-center">
    <v-button :icon="Search" size="large" circle />
    <v-button :icon="Search" circle />
    <v-button :icon="Search" size="small" circle />
  </div>
</template>

<script setup lang="ts">
import { VButton } from '@veyra-ui/theme-soft-relief'
import { Search } from '@element-plus/icons-vue'
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.items-center { align-items: center; }
.mb-4 { margin-block-end: 16px; }
</style>
