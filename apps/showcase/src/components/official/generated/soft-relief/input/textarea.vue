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
import { VInput } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const textarea = ref('')
</script>
