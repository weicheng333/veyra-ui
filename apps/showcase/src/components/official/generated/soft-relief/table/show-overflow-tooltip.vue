<template>
  <v-table :data="tableData" style="width: 100%">
    <v-table-column type="selection" width="55" />
    <!-- @vue-generic {User} -->
    <v-table-column label="Date" width="120">
      <template #default="scope">{{ scope.row.date }}</template>
    </v-table-column>
    <v-table-column property="name" label="Name" width="120" />
    <v-table-column
      property="address"
      label="use show-overflow-tooltip"
      width="240"
      show-overflow-tooltip
    />
    <v-table-column property="address" label="address" />
  </v-table>
</template>

<script lang="ts" setup>
import { VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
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
