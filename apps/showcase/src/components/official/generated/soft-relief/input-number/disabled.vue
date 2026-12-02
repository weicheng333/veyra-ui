<template>
  <v-input-number v-model="num" :disabled="true" />
</template>

<script lang="ts" setup>
import { VInputNumber } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const num = ref(1)
</script>
