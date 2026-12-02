<template>
  <v-select
    v-model="value"
    filterable
    placeholder="Select"
    style="width: 240px"
  >
    <v-option
      v-for="item in options"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    />
  </v-select>
</template>

<script lang="ts" setup>
import { VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref('')
const options = [
  {
    value: 'Option1',
    label: 'Option1',
  },
  {
    value: 'Option2',
    label: 'Option2',
  },
  {
    value: 'Option3',
    label: 'Option3',
  },
  {
    value: 'Option4',
    label: 'Option4',
  },
  {
    value: 'Option5',
    label: 'Option5',
  },
]
</script>
