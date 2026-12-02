<template>
  <v-table :data="tableData" style="width: 100%" max-height="250">
    <v-table-column fixed prop="date" label="Date" width="150" />
    <v-table-column prop="name" label="Name" width="120" />
    <v-table-column prop="state" label="State" width="120" />
    <v-table-column prop="city" label="City" width="120" />
    <v-table-column prop="address" label="Address" width="600" />
    <v-table-column prop="zip" label="Zip" width="120" />
    <!-- @vue-generic {UnwrapRef<typeof tableData>[number]} -->
    <v-table-column fixed="right" label="Operations" min-width="120">
      <template #default="scope">
        <v-button
          link
          type="primary"
          size="small"
          @click.prevent="deleteRow(scope.$index)"
        >
          Remove
        </v-button>
      </template>
    </v-table-column>
  </v-table>
  <v-button class="mt-4" style="width: 100%" @click="onAddItem">
    Add Item
  </v-button>
</template>

<script lang="ts" setup>
import { VButton, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import dayjs from 'dayjs'

import type { UnwrapRef } from 'vue'

const now = new Date()

const tableData = ref([
  {
    date: '2016-05-01',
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
    date: '2016-05-03',
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  },
])

const deleteRow = (index: number) => {
  tableData.value.splice(index, 1)
}

const onAddItem = () => {
  now.setDate(now.getDate() + 1)
  tableData.value.push({
    date: dayjs(now).format('YYYY-MM-DD'),
    name: 'Tom',
    state: 'California',
    city: 'Los Angeles',
    address: 'No. 189, Grove St, Los Angeles',
    zip: 'CA 90036',
  })
}
</script>

<style scoped>
.mt-4 { margin-block-start: 16px; }
</style>
