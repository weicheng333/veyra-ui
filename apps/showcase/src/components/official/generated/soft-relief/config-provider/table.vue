<template>
  <div>
    <div>
      <v-checkbox v-model="config.showOverflowTooltip">
        showOverflowTooltip
      </v-checkbox>
      <v-select
        v-model="config.tooltipEffect"
        class="ml-5"
        style="max-width: 150px"
      >
        <v-option value="dark" label="dark" />
        <v-option value="light" label="light" />
      </v-select>
    </div>
    <v-divider />
    <v-config-provider :table="config">
      <v-table :data="tableData" style="width: 100%">
        <v-table-column type="selection" width="55" />
        <v-table-column label="Date" width="120">
          <template #default="scope">{{ scope.row.date }}</template>
        </v-table-column>
        <v-table-column property="name" label="Name" width="120" />
        <v-table-column
          property="address"
          label="Address (inherited from config-provider)"
          width="300"
        />
        <v-table-column
          property="address"
          label="Address (explicit false)"
          :show-overflow-tooltip="false"
        />
      </v-table>
    </v-config-provider>
  </div>
</template>

<script lang="ts" setup>
import { VCheckbox, VConfigProvider, VDivider, VOption, VSelect, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'

import type { TableConfigContext } from 'element-plus'

const config = reactive<TableConfigContext>({
  showOverflowTooltip: true,
  tooltipEffect: 'dark',
})

interface User {
  date: string
  name: string
  address: string
}

const tableData: User[] = [
  {
    date: '2016-05-04',
    name: 'Aleyna Kutzner',
    address: 'Lohrbergstr. 86c, Süd Lilli, Saarland',
  },
  {
    date: '2016-05-03',
    name: 'Helen Jacobi',
    address: '760 A Street, South Frankfield, Illinois',
  },
  {
    date: '2016-05-02',
    name: 'Brandon Deckert',
    address: 'Arnold-Ohletz-Str. 41a, Alt Malinascheid, Thüringen',
  },
  {
    date: '2016-05-01',
    name: 'Margie Smith',
    address: '23618 Windsor Drive, West Ricardoview, Idaho',
  },
]
</script>

<style scoped>
.ml-5 { margin-inline-start: 20px; }
</style>
