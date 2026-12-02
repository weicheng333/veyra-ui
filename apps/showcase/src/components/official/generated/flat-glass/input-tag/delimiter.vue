<template>
  <v-input-tag
    v-model="input"
    draggable
    placeholder="Try to separate words with ,"
    delimiter=","
  />
</template>

<script lang="ts" setup>
import { VInputTag } from '@veyra-ui/theme-flat-glass'
import { ref } from 'vue'

const input = ref<string[]>([])
</script>
