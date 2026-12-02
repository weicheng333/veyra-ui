<template>
  <v-badge class="item" :value="1" :offset="[10, 5]">
    <v-button> offset</v-button>
  </v-badge>
</template>

<style scoped>
.item {
  margin-top: 10px;
  margin-right: 30px;
}
</style>

<script setup lang="ts">
import { VBadge, VButton } from '@veyra-ui/theme-soft-relief'
</script>
