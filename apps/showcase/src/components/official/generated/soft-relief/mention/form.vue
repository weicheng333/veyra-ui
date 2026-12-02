<template>
  <v-form
    ref="ruleFormRef"
    style="max-width: 600px"
    :model="ruleForm"
    :rules="rules"
  >
    <v-form-item label="name" prop="name">
      <v-mention v-model="ruleForm.name" :options="options" />
    </v-form-item>
    <v-form-item label="desc" prop="desc">
      <v-mention v-model="ruleForm.desc" type="textarea" :options="options" />
    </v-form-item>
    <v-form-item>
      <v-button type="primary" @click="submitForm(ruleFormRef)">
        Submit
      </v-button>
      <v-button @click="resetForm(ruleFormRef)">Reset</v-button>
    </v-form-item>
  </v-form>
</template>

<script lang="ts" setup>
import { VButton, VForm, VFormItem, VMention } from '@veyra-ui/theme-soft-relief'
import { reactive, ref } from 'vue'

import type { FormInstance, FormRules } from 'element-plus'

interface RuleForm {
  name: string
  desc: string
}
const ruleFormRef = ref<FormInstance>()
const ruleForm = reactive<RuleForm>({
  name: '',
  desc: '',
})

const options = ref([
  {
    label: 'Fuphoenixes',
    value: 'Fuphoenixes',
  },
  {
    label: 'kooriookami',
    value: 'kooriookami',
  },
  {
    label: 'Jeremy',
    value: 'Jeremy',
  },
  {
    label: 'btea',
    value: 'btea',
  },
])

const rules = reactive<FormRules<RuleForm>>({
  name: [{ required: true, message: 'Please input name', trigger: 'blur' }],
  desc: [{ required: true, message: 'Please input desc', trigger: 'blur' }],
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
</script>
