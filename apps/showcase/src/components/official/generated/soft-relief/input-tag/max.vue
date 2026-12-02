<template>
  <v-input-tag v-model="input" :max="3" placeholder="enter up to 3 tags" />
</template>

<script lang="ts" setup>
import { VInputTag } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const input = ref<string[]>()
</script>
