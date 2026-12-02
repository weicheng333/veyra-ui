<template>
  <v-timeline>
    <v-timeline-item center timestamp="2018/4/12" placement="top">
      <v-card>
        <h4>Update Github template</h4>
        <p>Tom committed 2018/4/12 20:46</p>
      </v-card>
    </v-timeline-item>
    <v-timeline-item timestamp="2018/4/3" placement="top">
      <v-card>
        <h4>Update Github template</h4>
        <p>Tom committed 2018/4/3 20:46</p>
      </v-card>
    </v-timeline-item>
    <v-timeline-item center timestamp="2018/4/2" placement="top">
      Event start
    </v-timeline-item>
    <v-timeline-item timestamp="2018/4/2" placement="top">
      Event end
    </v-timeline-item>
  </v-timeline>
</template>

<script setup lang="ts">
import { VCard, VTimeline, VTimelineItem } from '@veyra-ui/theme-soft-relief'
</script>
