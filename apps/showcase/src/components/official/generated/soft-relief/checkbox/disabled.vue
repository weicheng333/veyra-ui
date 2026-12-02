<template>
  <v-checkbox v-model="checked1" disabled>Disabled</v-checkbox>
  <v-checkbox v-model="checked2">Not disabled</v-checkbox>
</template>

<script lang="ts" setup>
import { VCheckbox } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const checked1 = ref(false)
const checked2 = ref(true)
</script>
