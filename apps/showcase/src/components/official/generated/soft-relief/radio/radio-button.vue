<template>
  <div>
    <v-radio-group v-model="radio" size="large" fill="#409eff">
      <v-radio-button label="New York" value="New York" />
      <v-radio-button label="Washington" value="Washington" />
      <v-radio-button label="Los Angeles" value="Los Angeles" />
      <v-radio-button label="Chicago" value="Chicago" />
    </v-radio-group>
  </div>
  <div style="margin-top: 20px">
    <v-radio-group v-model="radio" text-color="#fff" fill="#6c6cff">
      <v-radio-button label="New York" value="New York" />
      <v-radio-button label="Washington" value="Washington" />
      <v-radio-button label="Los Angeles" value="Los Angeles" />
      <v-radio-button label="Chicago" value="Chicago" />
    </v-radio-group>
  </div>
  <div style="margin-top: 20px">
    <v-radio-group v-model="radio" size="small">
      <v-radio-button label="New York" value="New York" />
      <v-radio-button label="Washington" value="Washington" disabled />
      <v-radio-button label="Los Angeles" value="Los Angeles" />
      <v-radio-button label="Chicago" value="Chicago" />
    </v-radio-group>
  </div>
</template>

<script lang="ts" setup>
import { VRadioButton, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const radio = ref('New York')
</script>
