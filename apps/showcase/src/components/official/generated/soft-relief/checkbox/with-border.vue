<template>
  <div>
    <v-checkbox v-model="checked1" label="Option1" size="large" border />
    <v-checkbox v-model="checked2" label="Option2" size="large" border />
  </div>
  <div class="mt-4">
    <v-checkbox v-model="checked3" label="Option1" border />
    <v-checkbox v-model="checked4" label="Option2" border />
  </div>
  <div class="mt-4">
    <v-checkbox-group v-model="checkboxGroup1" size="small">
      <v-checkbox label="Option1" value="Value1" border />
      <v-checkbox label="Option2" value="Value2" border />
    </v-checkbox-group>
  </div>
  <div class="mt-4">
    <v-checkbox-group v-model="checkboxGroup1" size="small">
      <v-checkbox label="Option1" value="Value1" border disabled />
      <v-checkbox label="Option2" value="Value2" border disabled />
    </v-checkbox-group>
  </div>
</template>

<script lang="ts" setup>
import { VCheckbox, VCheckboxGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const checked1 = ref(true)
const checked2 = ref(false)
const checked3 = ref(false)
const checked4 = ref(true)
const checkboxGroup1 = ref(['Value1'])
</script>

<style scoped>
.mt-4 { margin-block-start: 16px; }
</style>
