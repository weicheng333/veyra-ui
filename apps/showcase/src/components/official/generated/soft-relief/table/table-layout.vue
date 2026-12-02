<template>
  <v-radio-group v-model="tableLayout" class="mb-2">
    <v-radio-button value="fixed">fixed</v-radio-button>
    <v-radio-button value="auto">auto</v-radio-button>
  </v-radio-group>
  <v-table :data="tableData" :table-layout="tableLayout">
    <v-table-column prop="date" label="Date" />
    <v-table-column prop="name" label="Name" />
    <v-table-column prop="address" label="Address" />
  </v-table>
</template>

<script lang="ts" setup>
import { VRadioButton, VRadioGroup, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { TableInstance } from 'element-plus'

const tableLayout = ref<TableInstance['tableLayout']>('fixed')

const tableData = [
  {
    date: '2016-05-03',
    name: 'Tom',
    address: 'No. 189, Grove St, Los Angeles',
  },
  {
    date: '2016-05-02',
    name: 'Tom',
    address: 'No. 189, Grove St, Los Angeles',
  },
  {
    date: '2016-05-04',
    name: 'Tom',
    address: 'No. 189, Grove St, Los Angeles',
  },
  {
    date: '2016-05-01',
    name: 'Tom',
    address: 'No. 189, Grove St, Los Angeles',
  },
]
</script>

<style scoped>
.mb-2 { margin-block-end: 8px; }
</style>
