<template>
  <v-calendar ref="calendar">
    <template #header="{ date }">
      <span>Custom header content</span>
      <span>{{ date }}</span>
      <v-button-group>
        <v-button size="small" @click="selectDate('prev-year')">
          Previous Year
        </v-button>
        <v-button size="small" @click="selectDate('prev-month')">
          Previous Month
        </v-button>
        <v-button size="small" @click="selectDate('today')">Today</v-button>
        <v-button size="small" @click="selectDate('next-month')">
          Next Month
        </v-button>
        <v-button size="small" @click="selectDate('next-year')">
          Next Year
        </v-button>
      </v-button-group>
    </template>
  </v-calendar>
</template>

<script lang="ts" setup>
import { VButton, VButtonGroup, VCalendar } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { CalendarDateType, CalendarInstance } from 'element-plus'

const calendar = ref<CalendarInstance>()
const selectDate = (val: CalendarDateType) => {
  if (!calendar.value) return
  calendar.value.selectDate(val)
}
</script>
