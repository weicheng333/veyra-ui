<template>
  <div class="mb-2 ml-4">
    <v-radio-group v-model="radio1">
      <v-radio value="1" size="large">Option 1</v-radio>
      <v-radio value="2" size="large">Option 2</v-radio>
    </v-radio-group>
  </div>
  <div class="my-2 ml-4">
    <v-radio-group v-model="radio2">
      <v-radio value="1">Option 1</v-radio>
      <v-radio value="2">Option 2</v-radio>
    </v-radio-group>
  </div>
  <div class="my-4 ml-4">
    <v-radio-group v-model="radio3">
      <v-radio value="1" size="small">Option 1</v-radio>
      <v-radio value="2" size="small">Option 2</v-radio>
    </v-radio-group>
  </div>
</template>

<script lang="ts" setup>
import { VRadio, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const radio1 = ref('1')
const radio2 = ref('1')
const radio3 = ref('1')
</script>

<style scoped>
.mb-2 { margin-block-end: 8px; }
.ml-4 { margin-inline-start: 16px; }
.my-2 { margin-block: 8px; }
.my-4 { margin-block: 16px; }
</style>
