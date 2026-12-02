<template>
  <v-switch v-model="reverse" active-text="reverse" />

  <v-timeline class="mt-2" :reverse="reverse">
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
import { VSwitch, VTimeline, VTimelineItem } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const reverse = ref(true)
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

<style scoped>
.mt-2 { margin-block-start: 8px; }
</style>
