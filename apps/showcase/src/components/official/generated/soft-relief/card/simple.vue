<template>
  <v-card style="max-width: 480px">
    <p v-for="o in 4" :key="o" class="text item">{{ 'List item ' + o }}</p>
  </v-card>
</template>

<script setup lang="ts">
import { VCard } from '@veyra-ui/theme-soft-relief'
</script>
