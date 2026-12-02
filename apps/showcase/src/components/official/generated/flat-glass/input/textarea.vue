<template>
  <v-input
    v-model="textarea"
    style="width: 240px"
    :rows="2"
    type="textarea"
    placeholder="Please input"
  />
</template>

<script lang="ts" setup>
import { VInput } from '@veyra-ui/theme-flat-glass'
import { ref } from 'vue'

const textarea = ref('')
</script>
