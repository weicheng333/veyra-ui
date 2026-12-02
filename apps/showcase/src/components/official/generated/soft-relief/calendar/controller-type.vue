<template>
  <v-radio-group v-model="controllerType">
    <v-radio-button label="select" value="select" />
    <v-radio-button label="button" value="button" />
  </v-radio-group>

  <v-calendar v-model="value" :controller-type="controllerType" />
</template>

<script lang="ts" setup>
import { VCalendar, VRadioButton, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const controllerType = ref<'select' | 'button'>('select')
const value = ref(new Date())
</script>
