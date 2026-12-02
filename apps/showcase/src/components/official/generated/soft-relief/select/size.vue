<template>
  <div class="flex flex-wrap gap-4 items-center">
    <v-select
      v-model="value"
      placeholder="Select"
      size="large"
      style="width: 240px"
    >
      <v-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </v-select>
    <v-select v-model="value" placeholder="Select" style="width: 240px">
      <v-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </v-select>
    <v-select
      v-model="value"
      placeholder="Select"
      size="small"
      style="width: 240px"
    >
      <v-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </v-select>
  </div>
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

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.items-center { align-items: center; }
.gap-4 { gap: 16px; }
</style>
