<template>
  <v-form :inline="true" :model="formInline" class="demo-form-inline">
    <v-form-item label="Approved by">
      <v-input v-model="formInline.user" placeholder="Approved by" clearable />
    </v-form-item>
    <v-form-item label="Activity zone">
      <v-select
        v-model="formInline.region"
        placeholder="Activity zone"
        clearable
      >
        <v-option label="Zone one" value="shanghai" />
        <v-option label="Zone two" value="beijing" />
      </v-select>
    </v-form-item>
    <v-form-item label="Activity time">
      <v-date-picker
        v-model="formInline.date"
        type="date"
        placeholder="Pick a date"
        clearable
      />
    </v-form-item>
    <v-form-item>
      <v-button type="primary" @click="onSubmit">Query</v-button>
    </v-form-item>
  </v-form>
</template>

<script lang="ts" setup>
import { VButton, VDatePicker, VForm, VFormItem, VInput, VOption, VSelect } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'

const formInline = reactive({
  user: '',
  region: '',
  date: '',
})

const onSubmit = () => {
  console.log('submit!')
}
</script>

<style scoped>

:deep(.demo-form-inline .el-input) {
  --el-input-width: 220px;
}
:deep(.demo-form-inline .el-select) {
  --el-select-width: 220px;
}
</style>
