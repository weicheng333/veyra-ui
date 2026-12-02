<template>
  <v-input
    v-model="input"
    style="width: 240px"
    disabled
    placeholder="Please input"
  />
</template>

<script lang="ts" setup>
import { VInput } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const input = ref('')
</script>
