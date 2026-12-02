<template>
  <v-rate v-model="value" clearable />
</template>

<script lang="ts" setup>
import { VRate } from '@veyra-ui/theme-flat-glass'
import { ref } from 'vue'

const value = ref(3)
</script>
