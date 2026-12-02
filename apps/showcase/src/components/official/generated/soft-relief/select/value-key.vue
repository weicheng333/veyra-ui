<template>
  <div class="m-4">
    <v-select
      v-model="value"
      value-key="id"
      placeholder="Select"
      style="width: 240px"
    >
      <v-option
        v-for="item in options"
        :key="item.id"
        :label="item.label"
        :value="item"
      />
    </v-select>
    <p>
      selected option's description:
      {{ value ? value.desc : 'no select' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

type Option = {
  id: number
  label: string
  desc: string
}
const value = ref<Option>()
const options = ref([
  { id: 1, label: 'Option A', desc: 'Option A - 230506' },
  { id: 2, label: 'Option B', desc: 'Option B - 230506' },
  { id: 3, label: 'Option C', desc: 'Option C - 230506' },
  { id: 4, label: 'Option A', desc: 'Option A - 230507' },
])
</script>

<style scoped>
.m-4 { margin: 16px; }
</style>
