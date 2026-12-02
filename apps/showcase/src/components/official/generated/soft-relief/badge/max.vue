<template>
  <v-badge :value="200" :max="99" class="item">
    <v-button>comments</v-button>
  </v-badge>
  <v-badge :value="100" :max="10" class="item">
    <v-button>replies</v-button>
  </v-badge>
</template>

<style scoped>
.item {
  margin-top: 10px;
  margin-right: 40px;
}
</style>

<script setup lang="ts">
import { VBadge, VButton } from '@veyra-ui/theme-soft-relief'
</script>
