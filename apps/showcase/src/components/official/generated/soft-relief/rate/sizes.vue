<template>
  <v-rate v-model="value" size="large" />
  <br />
  <v-rate v-model="value" />
  <br />
  <v-rate v-model="value" size="small" />
</template>

<script lang="ts" setup>
import { VRate } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref(0)
</script>
