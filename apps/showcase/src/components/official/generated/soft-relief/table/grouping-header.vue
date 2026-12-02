<template>
  <v-table :data="tableData" style="width: 100%">
    <v-table-column prop="date" label="Date" width="150" />
    <v-table-column label="Delivery Info">
      <v-table-column prop="name" label="Name" width="120" />
      <v-table-column label="Address Info">
        <v-table-column prop="state" label="State" width="120" />
        <v-table-column prop="city" label="City" width="120" />
        <v-table-column prop="address" label="Address" />
        <v-table-column prop="zip" label="Zip" width="120" />
      </v-table-column>
    </v-table-column>
  </v-table>
</template>

<script lang="ts" setup>
import { VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
const tableData = [
  {
    date: '2016-05-03',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
  {
    date: '2016-05-02',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
  {
    date: '2016-05-04',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
  {
    date: '2016-05-01',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
  {
    date: '2016-05-08',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
  {
    date: '2016-05-06',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
  {
    date: '2016-05-07',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
]
</script>
