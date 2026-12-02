<template>
  <v-form
    ref="ruleFormRef"
    style="max-width: 600px"
    :model="ruleForm"
    :rules="rules"
    label-width="auto"
  >
    <v-form-item label="Activity name" prop="name">
      <v-input v-model="ruleForm.name" />
    </v-form-item>
    <v-form-item label="Activity zone" prop="region">
      <v-select v-model="ruleForm.region" placeholder="Activity zone">
        <v-option label="Zone one" value="shanghai" />
        <v-option label="Zone two" value="beijing" />
      </v-select>
    </v-form-item>
    <v-form-item label="Activity count" prop="count">
      <v-select-v2
        v-model="ruleForm.count"
        placeholder="Activity count"
        :options="options"
      />
    </v-form-item>
    <v-form-item label="Activity time" required>
      <v-col :span="11">
        <v-form-item prop="date1">
          <v-date-picker
            v-model="ruleForm.date1"
            type="date"
            aria-label="Pick a date"
            placeholder="Pick a date"
            style="width: 100%"
          />
        </v-form-item>
      </v-col>
      <v-col class="text-center" :span="2">
        <span class="text-gray-500">-</span>
      </v-col>
      <v-col :span="11">
        <v-form-item prop="date2">
          <v-time-picker
            v-model="ruleForm.date2"
            aria-label="Pick a time"
            placeholder="Pick a time"
            style="width: 100%"
          />
        </v-form-item>
      </v-col>
    </v-form-item>
    <v-form-item label="Instant delivery" prop="delivery">
      <v-switch v-model="ruleForm.delivery" />
    </v-form-item>
    <v-form-item label="Activity location" prop="location">
      <v-segmented v-model="ruleForm.location" :options="locationOptions" />
    </v-form-item>
    <v-form-item label="Activity type" prop="type">
      <v-checkbox-group v-model="ruleForm.type">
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
    <v-form-item label="Resources" prop="resource">
      <v-radio-group v-model="ruleForm.resource">
        <v-radio value="Sponsorship">Sponsorship</v-radio>
        <v-radio value="Venue">Venue</v-radio>
      </v-radio-group>
    </v-form-item>
    <v-form-item label="Activity form" prop="desc">
      <v-input v-model="ruleForm.desc" type="textarea" />
    </v-form-item>
    <v-form-item>
      <v-button type="primary" @click="submitForm(ruleFormRef)">
        Create
      </v-button>
      <v-button @click="resetForm(ruleFormRef)">Reset</v-button>
    </v-form-item>
  </v-form>
</template>

<script lang="ts" setup>
import { VButton, VCheckbox, VCheckboxGroup, VCol, VDatePicker, VForm, VFormItem, VInput, VOption, VRadio, VRadioGroup, VSegmented, VSelect, VSelectV2, VSwitch, VTimePicker } from '@veyra-ui/theme-soft-relief'
import { reactive, ref } from 'vue'

import type { FormInstance, FormRules } from 'element-plus'

interface RuleForm {
  name: string
  region: string
  count: string
  date1: string
  date2: string
  delivery: boolean
  location: string
  type: string[]
  resource: string
  desc: string
}

const ruleFormRef = ref<FormInstance>()
const ruleForm = reactive<RuleForm>({
  name: 'Hello',
  region: '',
  count: '',
  date1: '',
  date2: '',
  delivery: false,
  location: '',
  type: [],
  resource: '',
  desc: '',
})

const locationOptions = ['Home', 'Company', 'School']

const rules = reactive<FormRules<RuleForm>>({
  name: [
    { required: true, message: 'Please input Activity name', trigger: 'blur' },
    { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
  ],
  region: [
    {
      required: true,
      message: 'Please select Activity zone',
      trigger: 'change',
    },
  ],
  count: [
    {
      required: true,
      message: 'Please select Activity count',
      trigger: 'change',
    },
  ],
  date1: [
    {
      type: 'date',
      required: true,
      message: 'Please pick a date',
      trigger: 'change',
    },
  ],
  date2: [
    {
      type: 'date',
      required: true,
      message: 'Please pick a time',
      trigger: 'change',
    },
  ],
  location: [
    {
      required: true,
      message: 'Please select a location',
      trigger: 'change',
    },
  ],
  type: [
    {
      type: 'array',
      required: true,
      message: 'Please select at least one activity type',
      trigger: 'change',
    },
  ],
  resource: [
    {
      required: true,
      message: 'Please select activity resource',
      trigger: 'change',
    },
  ],
  desc: [
    { required: true, message: 'Please input activity form', trigger: 'blur' },
  ],
})

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log('submit!')
    } else {
      console.log('error submit!', fields)
    }
  })
}

const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}

const options = Array.from({ length: 10000 }).map((_, idx) => ({
  value: `${idx + 1}`,
  label: `${idx + 1}`,
}))
</script>

<style scoped>
.text-center { text-align: center; }
.text-gray-500 { color: var(--el-text-color-secondary, #6b7280); }
</style>
