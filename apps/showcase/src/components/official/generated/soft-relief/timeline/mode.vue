<template>
  <v-radio-group v-model="mode">
    <v-radio-button label="start" value="start" />
    <v-radio-button label="alternate" value="alternate" />
    <v-radio-button label="alternate-reverse" value="alternate-reverse" />
    <v-radio-button label="end" value="end" />
  </v-radio-group>

  <v-timeline class="mt-4" :mode="mode">
    <v-timeline-item
      v-for="(activity, index) in activities"
      :key="index"
      :timestamp="activity.timestamp"
    >
      {{ activity.content }}
    </v-timeline-item>
  </v-timeline>
</template>

<script lang="ts" setup>
import { VRadioButton, VRadioGroup, VTimeline, VTimelineItem } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { TimelineProps } from 'element-plus'

const activities = [
  {
    content: 'Event start',
    timestamp: '2018-04-15',
  },
  {
    content: 'Approved',
    timestamp: '2018-04-13',
  },
  {
    content: 'Success',
    timestamp: '2018-04-11',
  },
]

const mode = ref<TimelineProps['mode']>('start')
</script>

<style scoped>
.mt-4 { margin-block-start: 16px; }
</style>
