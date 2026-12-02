<template>
  <v-calendar v-model="value" />
</template>

<script lang="ts" setup>
import { VCalendar } from '@veyra-ui/theme-flat-glass'
import { ref } from 'vue'

const value = ref(new Date())
</script>
