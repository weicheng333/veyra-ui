<template>
  <v-input-tag v-model="input" size="large" placeholder="Please input" />
  <br />
  <v-input-tag v-model="input" placeholder="Please input" />
  <br />
  <v-input-tag v-model="input" size="small" placeholder="Please input" />
</template>

<script lang="ts" setup>
import { VInputTag } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const input = ref<string[]>()
</script>
