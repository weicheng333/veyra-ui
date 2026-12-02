<template>
  <v-card style="max-width: 480px">
    <template #header>
      <div class="card-header">
        <span>Card name</span>
      </div>
    </template>
    <p v-for="o in 4" :key="o" class="text item">{{ 'List item ' + o }}</p>
    <template #footer>Footer content</template>
  </v-card>
</template>

<script setup lang="ts">
import { VCard } from '@veyra-ui/theme-soft-relief'
</script>
