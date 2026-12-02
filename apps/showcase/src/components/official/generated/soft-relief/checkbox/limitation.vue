<template>
  <v-checkbox-group v-model="checkedCities" :min="1" :max="2">
    <v-checkbox v-for="city in cities" :key="city" :label="city" :value="city">
      {{ city }}
    </v-checkbox>
  </v-checkbox-group>
</template>

<script lang="ts" setup>
import { VCheckbox, VCheckboxGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const checkedCities = ref(['Shanghai', 'Beijing'])
const cities = ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen']
</script>
