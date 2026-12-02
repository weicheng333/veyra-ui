<template>
  <v-calendar :range="[new Date(2019, 2, 4), new Date(2019, 2, 24)]" />
</template>

<script setup lang="ts">
import { VCalendar } from '@veyra-ui/theme-soft-relief'
</script>
