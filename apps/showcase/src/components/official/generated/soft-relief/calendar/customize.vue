<template>
  <v-calendar>
    <template #date-cell="{ data }">
      <p :class="data.isSelected ? 'is-selected' : ''">
        {{ data.day.split('-').slice(1).join('-') }}
        {{ data.isSelected ? '✔️' : '' }}
      </p>
    </template>
  </v-calendar>
</template>

<style scoped>

.is-selected {
  color: #1989fa;
}
</style>

<script setup lang="ts">
import { VCalendar } from '@veyra-ui/theme-soft-relief'
</script>
