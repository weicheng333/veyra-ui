<template>
  <v-input-tag
    v-model="input"
    placeholder="Please input"
    aria-label="Please click the Enter key after input"
  />
</template>

<script lang="ts" setup>
import { VInputTag } from '@veyra-ui/theme-flat-glass'
import { ref } from 'vue'

const input = ref<string[]>()
</script>
