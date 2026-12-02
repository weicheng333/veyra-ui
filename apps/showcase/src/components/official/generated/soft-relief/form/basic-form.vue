<template>
  <v-form :model="form" label-width="auto" style="max-width: 600px">
    <v-form-item label="Activity name">
      <v-input v-model="form.name" />
    </v-form-item>
    <v-form-item label="Activity zone">
      <v-select v-model="form.region" placeholder="please select your zone">
        <v-option label="Zone one" value="shanghai" />
        <v-option label="Zone two" value="beijing" />
      </v-select>
    </v-form-item>
    <v-form-item label="Activity time">
      <v-col :span="11">
        <v-date-picker
          v-model="form.date1"
          type="date"
          placeholder="Pick a date"
          style="width: 100%"
        />
      </v-col>
      <v-col :span="2" class="text-center">
        <span class="text-gray-500">-</span>
      </v-col>
      <v-col :span="11">
        <v-time-picker
          v-model="form.date2"
          placeholder="Pick a time"
          style="width: 100%"
        />
      </v-col>
    </v-form-item>
    <v-form-item label="Instant delivery">
      <v-switch v-model="form.delivery" />
    </v-form-item>
    <v-form-item label="Activity type">
      <v-checkbox-group v-model="form.type">
        <v-checkbox value="Online activities" name="type">
          Online activities
        </v-checkbox>
        <v-checkbox value="Promotion activities" name="type">
          Promotion activities
        </v-checkbox>
        <v-checkbox value="Offline activities" name="type">
          Offline activities
        </v-checkbox>
        <v-checkbox value="Simple brand exposure" name="type">
          Simple brand exposure
        </v-checkbox>
      </v-checkbox-group>
    </v-form-item>
    <v-form-item label="Resources">
      <v-radio-group v-model="form.resource">
        <v-radio value="Sponsor">Sponsor</v-radio>
        <v-radio value="Venue">Venue</v-radio>
      </v-radio-group>
    </v-form-item>
    <v-form-item label="Activity form">
      <v-input v-model="form.desc" type="textarea" />
    </v-form-item>
    <v-form-item>
      <v-button type="primary" @click="onSubmit">Create</v-button>
      <v-button>Cancel</v-button>
    </v-form-item>
  </v-form>
</template>

<script lang="ts" setup>
import { VButton, VCheckbox, VCheckboxGroup, VCol, VDatePicker, VForm, VFormItem, VInput, VOption, VRadio, VRadioGroup, VSelect, VSwitch, VTimePicker } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'

// do not use same name with ref
const form = reactive({
  name: '',
  region: '',
  date1: '',
  date2: '',
  delivery: false,
  type: [],
  resource: '',
  desc: '',
})

const onSubmit = () => {
  console.log('submit!')
}
</script>

<style scoped>
.text-center { text-align: center; }
.text-gray-500 { color: var(--el-text-color-secondary, #6b7280); }
</style>
