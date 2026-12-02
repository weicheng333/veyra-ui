<template>
  <v-input
    v-model="textarea1"
    style="width: 240px"
    autosize
    type="textarea"
    placeholder="Please input"
  />
  <div style="margin: 20px 0" />
  <v-input
    v-model="textarea2"
    style="width: 240px"
    :autosize="{ minRows: 2, maxRows: 4 }"
    type="textarea"
    placeholder="Please input"
  />
</template>

<script lang="ts" setup>
import { VInput } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const textarea1 = ref('')
const textarea2 = ref('')
</script>
