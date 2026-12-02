<template>
  <v-timeline>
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
import { VTimeline, VTimelineItem } from '@veyra-ui/theme-soft-relief'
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
</script>
