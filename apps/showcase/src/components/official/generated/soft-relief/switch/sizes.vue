<template>
  <v-switch
    v-model="value"
    size="large"
    active-text="Open"
    inactive-text="Close"
  />
  <br />
  <v-switch v-model="value" active-text="Open" inactive-text="Close" />
  <br />
  <v-switch
    v-model="value"
    size="small"
    active-text="Open"
    inactive-text="Close"
  />
</template>

<script lang="ts" setup>
import { VSwitch } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const value = ref(true)
</script>
