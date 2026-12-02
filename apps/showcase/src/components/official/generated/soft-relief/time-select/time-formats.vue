<template>
  <v-time-select
    v-model="value"
    style="width: 240px"
    start="00:00"
    step="00:30"
    end="23:59"
    placeholder="Select time"
    format="hh:mm A"
  />
</template>

<script lang="ts" setup>
import { VTimeSelect } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref('')
</script>
