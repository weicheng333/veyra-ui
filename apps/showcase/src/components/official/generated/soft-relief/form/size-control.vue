<template>
  <div>
    <v-radio-group v-model="size" aria-label="size control">
      <v-radio-button value="large">large</v-radio-button>
      <v-radio-button value="default">default</v-radio-button>
      <v-radio-button value="small">small</v-radio-button>
    </v-radio-group>
    <v-radio-group v-model="labelPosition" aria-label="position control">
      <v-radio-button value="left">Left</v-radio-button>
      <v-radio-button value="right">Right</v-radio-button>
      <v-radio-button value="top">Top</v-radio-button>
    </v-radio-group>
  </div>
  <br />
  <v-form
    style="max-width: 600px"
    :model="sizeForm"
    label-width="auto"
    :label-position="labelPosition"
    :size="size"
  >
    <v-form-item label="Activity name">
      <v-input v-model="sizeForm.name" />
    </v-form-item>
    <v-form-item label="Activity zone">
      <v-select
        v-model="sizeForm.region"
        placeholder="please select your zone"
      >
        <v-option label="Zone one" value="shanghai" />
        <v-option label="Zone two" value="beijing" />
      </v-select>
    </v-form-item>
    <v-form-item label="Activity time">
      <v-col :span="11">
        <v-date-picker
          v-model="sizeForm.date1"
          type="date"
          aria-label="Pick a date"
          placeholder="Pick a date"
          style="width: 100%"
        />
      </v-col>
      <v-col class="text-center" :span="1" style="margin: 0 0.5rem">-</v-col>
      <v-col :span="11">
        <v-time-picker
          v-model="sizeForm.date2"
          aria-label="Pick a time"
          placeholder="Pick a time"
          style="width: 100%"
        />
      </v-col>
    </v-form-item>
    <v-form-item label="Activity type">
      <v-checkbox-group v-model="sizeForm.type">
        <v-checkbox-button value="Online activities" name="type">
          Online activities
        </v-checkbox-button>
        <v-checkbox-button value="Promotion activities" name="type">
          Promotion activities
        </v-checkbox-button>
      </v-checkbox-group>
    </v-form-item>
    <v-form-item label="Resources">
      <v-radio-group v-model="sizeForm.resource">
        <v-radio border value="Sponsor">Sponsor</v-radio>
        <v-radio border value="Venue">Venue</v-radio>
      </v-radio-group>
    </v-form-item>
    <v-form-item>
      <v-button type="primary" @click="onSubmit">Create</v-button>
      <v-button>Cancel</v-button>
    </v-form-item>
  </v-form>
</template>

<script lang="ts" setup>
import { VButton, VCheckboxButton, VCheckboxGroup, VCol, VDatePicker, VForm, VFormItem, VInput, VOption, VRadio, VRadioButton, VRadioGroup, VSelect, VTimePicker } from '@veyra-ui/theme-soft-relief'
import { reactive, ref } from 'vue'

import type { ComponentSize, FormProps } from 'element-plus'

const size = ref<ComponentSize>('default')
const labelPosition = ref<FormProps['labelPosition']>('right')

const sizeForm = reactive({
  name: '',
  region: '',
  date1: '',
  date2: '',
  delivery: false,
  type: [],
  resource: '',
  desc: '',
})

function onSubmit() {
  console.log('submit!')
}
</script>

<style scoped>

:deep(.el-radio-group) {
  margin-right: 12px;
}

.text-center { text-align: center; }
</style>
