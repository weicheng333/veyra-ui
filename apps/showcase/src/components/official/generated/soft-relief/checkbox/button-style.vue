<template>
  <div>
    <v-checkbox-group v-model="checkboxGroup1" size="large">
      <v-checkbox-button v-for="city in cities" :key="city" :value="city">
        {{ city }}
      </v-checkbox-button>
    </v-checkbox-group>
  </div>
  <div class="demo-button-style">
    <v-checkbox-group v-model="checkboxGroup2">
      <v-checkbox-button v-for="city in cities" :key="city" :value="city">
        {{ city }}
      </v-checkbox-button>
    </v-checkbox-group>
  </div>
  <div class="demo-button-style">
    <v-checkbox-group v-model="checkboxGroup3" size="small">
      <v-checkbox-button
        v-for="city in cities"
        :key="city"
        :value="city"
        :disabled="city === 'Beijing'"
      >
        {{ city }}
      </v-checkbox-button>
    </v-checkbox-group>
  </div>
  <div class="demo-button-style">
    <v-checkbox-group v-model="checkboxGroup4" size="small" disabled>
      <v-checkbox-button v-for="city in cities" :key="city" :value="city">
        {{ city }}
      </v-checkbox-button>
    </v-checkbox-group>
  </div>
</template>

<script lang="ts" setup>
import { VCheckboxButton, VCheckboxGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const checkboxGroup1 = ref(['Shanghai'])
const checkboxGroup2 = ref(['Shanghai'])
const checkboxGroup3 = ref(['Shanghai'])
const checkboxGroup4 = ref(['Shanghai'])
const cities = ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen']
</script>

<style scoped>
.demo-button-style {
  margin-top: 24px;
}
</style>
