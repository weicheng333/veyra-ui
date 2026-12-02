<template>
  <div>
    <v-checkbox v-model="checked1" label="Option 1" size="large" />
    <v-checkbox v-model="checked2" label="Option 2" size="large" />
  </div>
  <div class="my-2">
    <v-checkbox v-model="checked3" label="Option 1" />
    <v-checkbox v-model="checked4" label="Option 2" />
  </div>
  <div class="mt-2">
    <v-checkbox v-model="checked5" label="Option 1" size="small" />
    <v-checkbox v-model="checked6" label="Option 2" size="small" />
  </div>
</template>

<script lang="ts" setup>
import { VCheckbox } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const checked1 = ref(true)
const checked2 = ref(false)
const checked3 = ref(false)
const checked4 = ref(false)
const checked5 = ref(false)
const checked6 = ref(false)
</script>

<style scoped>
.mt-2 { margin-block-start: 8px; }
.my-2 { margin-block: 8px; }
</style>
