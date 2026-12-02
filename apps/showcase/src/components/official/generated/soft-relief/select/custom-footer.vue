<template>
  <v-select v-model="value" placeholder="Select" style="width: 240px">
    <v-option
      v-for="item in cities"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    />
    <template #footer>
      <v-button v-if="!isAdding" text bg size="small" @click="onAddOption">
        Add an option
      </v-button>
      <template v-else>
        <v-input
          v-model="optionName"
          class="option-input"
          placeholder="input option name"
          size="small"
        />
        <v-button type="primary" size="small" @click="onConfirm">
          confirm
        </v-button>
        <v-button size="small" @click="clear">cancel</v-button>
      </template>
    </template>
  </v-select>
</template>

<script lang="ts" setup>
import { VButton, VInput, VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { CheckboxValueType } from 'element-plus'

const isAdding = ref(false)
const value = ref<CheckboxValueType[]>([])
const optionName = ref('')
const cities = ref([
  {
    value: 'Beijing',
    label: 'Beijing',
  },
  {
    value: 'Shanghai',
    label: 'Shanghai',
  },
  {
    value: 'Nanjing',
    label: 'Nanjing',
  },
  {
    value: 'Chengdu',
    label: 'Chengdu',
  },
  {
    value: 'Shenzhen',
    label: 'Shenzhen',
  },
  {
    value: 'Guangzhou',
    label: 'Guangzhou',
  },
])

const onAddOption = () => {
  isAdding.value = true
}

const onConfirm = () => {
  if (optionName.value) {
    cities.value.push({
      label: optionName.value,
      value: optionName.value,
    })
    clear()
  }
}

const clear = () => {
  optionName.value = ''
  isAdding.value = false
}
</script>

<style scoped>

.option-input {
  width: 100%;
  margin-bottom: 8px;
}
</style>
