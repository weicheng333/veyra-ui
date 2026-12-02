<template>
  <v-table :data="tableData" style="width: 100%">
    <v-table-column fixed prop="date" label="Date" width="150" />
    <v-table-column prop="name" label="Name" width="120" />
    <v-table-column prop="state" label="State" width="120" />
    <v-table-column prop="city" label="City" width="120" />
    <v-table-column prop="address" label="Address" width="600" />
    <v-table-column prop="zip" label="Zip" width="120" />
    <v-table-column fixed="right" label="Operations" min-width="120">
      <template #default>
        <v-button link type="primary" size="small" @click="handleClick">
          Detail
        </v-button>
        <v-button link type="primary" size="small">Edit</v-button>
      </template>
    </v-table-column>
  </v-table>
</template>

<script lang="ts" setup>
import { VButton, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
const handleClick = () => {
  console.log('click')
}

const tableData = [
  {
    date: '2016-05-03',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
    tag: 'Home',
  },
  {
    date: '2016-05-02',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
    tag: 'Office',
  },
  {
    date: '2016-05-04',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
    tag: 'Home',
  },
  {
    date: '2016-05-01',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
    tag: 'Office',
  },
]
</script>
