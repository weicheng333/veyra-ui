<template>
  <div>
    <div class="flex gap-4">
      <div class="flex flex-col basis-150px gap-1">
        <span>Type:</span>
        <v-select v-model="type">
          <v-option
            v-for="optionType in types"
            :key="optionType"
            :value="optionType"
          />
        </v-select>
      </div>
    </div>
    <v-divider />
    <div class="flex justify-center">
      <v-date-picker-panel v-model="date" :type="type" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { VDatePickerPanel, VDivider, VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { ref, watch } from 'vue'

import type { DatePickerType } from 'element-plus'

const date = ref()
const type = ref<DatePickerType>('date')

watch(type, () => {
  date.value = undefined
})

const types: DatePickerType[] = [
  'year',
  'years',
  'month',
  'months',
  'date',
  'dates',
  'week',
  'quarter',
  'quarters',
  'quarterrange',
  'datetime',
  'datetimerange',
  'daterange',
  'monthrange',
  'yearrange',
]
</script>

<style scoped>
.basis-150px { flex-basis: 150px; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-col { flex-direction: column; align-items: stretch; }
.justify-center { justify-content: center; }
.gap-1 { gap: 4px; }
.gap-4 { gap: 16px; }
</style>
