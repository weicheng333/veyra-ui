<template>
  <div class="mb-4 flex items-center">
    <v-form-item label="Scroll pixels" class="mr-4">
      <v-input v-model="scrollDelta" />
    </v-form-item>
    <v-form-item label="Scroll rows">
      <v-input v-model="scrollRows" />
    </v-form-item>
  </div>
  <div class="mb-4 flex items-center">
    <v-button @click="scrollByPixels"> Scroll by pixels </v-button>
    <v-button @click="scrollByRows"> Scroll by rows </v-button>
  </div>
  <div style="height: 400px">
    <v-auto-resizer>
      <template #default="{ height, width }">
        <v-table-v2
          ref="tableRef"
          :columns="columns"
          :data="data"
          :width="width"
          :height="height"
          fixed
        />
      </template>
    </v-auto-resizer>
  </div>
</template>

<script lang="ts" setup>
import { VAutoResizer, VButton, VFormItem, VInput, VTableV2 } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { TableV2Instance } from 'element-plus'

const generateColumns = (length = 10, prefix = 'column-', props?: any) =>
  Array.from({ length }).map((_, columnIndex) => ({
    ...props,
    key: `${prefix}${columnIndex}`,
    dataKey: `${prefix}${columnIndex}`,
    title: `Column ${columnIndex}`,
    width: 150,
  }))

const generateData = (
  columns: ReturnType<typeof generateColumns>,
  length = 200,
  prefix = 'row-'
) =>
  Array.from({ length }).map((_, rowIndex) => {
    return columns.reduce(
      (rowData, column, columnIndex) => {
        rowData[column.dataKey] = `Row ${rowIndex} - Col ${columnIndex}`
        return rowData
      },
      {
        id: `${prefix}${rowIndex}`,
        parentId: null,
      }
    )
  })

const columns = generateColumns(10)
const data = generateData(columns, 200)
const tableRef = ref<TableV2Instance>()
const scrollDelta = ref(200)
const scrollRows = ref(10)

function scrollByPixels() {
  tableRef.value?.scrollToTop(scrollDelta.value)
}

function scrollByRows() {
  tableRef.value?.scrollToRow(scrollRows.value)
}
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.items-center { align-items: center; }
.mb-4 { margin-block-end: 16px; }
.mr-4 { margin-inline-end: 16px; }
</style>
