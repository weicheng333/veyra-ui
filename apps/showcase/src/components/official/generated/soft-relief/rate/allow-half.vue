<template>
  <v-rate v-model="value" allow-half />
</template>

<script lang="ts" setup>
import { VRate } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref()
</script>
