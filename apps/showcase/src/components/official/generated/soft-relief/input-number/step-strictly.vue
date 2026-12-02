<template>
  <v-input-number v-model="num" :step="2" step-strictly />
</template>

<script lang="ts" setup>
import { VInputNumber } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const num = ref(2)
</script>
