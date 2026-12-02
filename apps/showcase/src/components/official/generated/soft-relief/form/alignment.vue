<template>
  <v-form
    :label-position="labelPosition"
    label-width="auto"
    :model="formLabelAlign"
    style="max-width: 600px"
  >
    <v-form-item label="Form Align" label-position="right">
      <v-radio-group v-model="labelPosition" aria-label="label position">
        <v-radio-button value="left">Left</v-radio-button>
        <v-radio-button value="right">Right</v-radio-button>
        <v-radio-button value="top">Top</v-radio-button>
      </v-radio-group>
    </v-form-item>
    <v-form-item label="Form Item Align" label-position="right">
      <v-radio-group
        v-model="itemLabelPosition"
        aria-label="item label position"
      >
        <v-radio-button value="">Empty</v-radio-button>
        <v-radio-button value="left">Left</v-radio-button>
        <v-radio-button value="right">Right</v-radio-button>
        <v-radio-button value="top">Top</v-radio-button>
      </v-radio-group>
    </v-form-item>
    <v-form-item label="Name" :label-position="itemLabelPosition">
      <v-input v-model="formLabelAlign.name" />
    </v-form-item>
    <v-form-item label="Activity zone" :label-position="itemLabelPosition">
      <v-input v-model="formLabelAlign.region" />
    </v-form-item>
    <v-form-item label="Activity form" :label-position="itemLabelPosition">
      <v-input v-model="formLabelAlign.type" />
    </v-form-item>
  </v-form>
</template>

<script lang="ts" setup>
import { VForm, VFormItem, VInput, VRadioButton, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { reactive, ref } from 'vue'

import type { FormItemProps, FormProps } from 'element-plus'

const labelPosition = ref<FormProps['labelPosition']>('right')
const itemLabelPosition = ref<FormItemProps['labelPosition']>('')
const formLabelAlign = reactive({
  name: '',
  region: '',
  type: '',
})
</script>
