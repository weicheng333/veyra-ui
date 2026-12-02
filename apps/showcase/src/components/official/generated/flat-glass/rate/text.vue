<template>
  <v-rate
    v-model="value"
    :texts="['oops', 'disappointed', 'normal', 'good', 'great']"
    show-text
  />
</template>

<script lang="ts" setup>
import { VRate } from '@veyra-ui/theme-flat-glass'
import { ref } from 'vue'

const value = ref()
</script>
