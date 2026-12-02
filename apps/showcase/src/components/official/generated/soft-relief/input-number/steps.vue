<template>
  <v-input-number v-model="num" :step="2" />
</template>

<script lang="ts" setup>
import { VInputNumber } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const num = ref(5)
</script>
