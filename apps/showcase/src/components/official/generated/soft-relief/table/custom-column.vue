<template>
  <v-table :data="tableData" style="width: 100%">
    <!-- @vue-generic {User} -->
    <v-table-column label="Date" width="180">
      <template #default="scope">
        <div style="display: flex; align-items: center">
          <v-icon><timer /></v-icon>
          <span style="margin-left: 10px">{{ scope.row.date }}</span>
        </div>
      </template>
    </v-table-column>
    <!-- @vue-generic {User} -->
    <v-table-column label="Name" width="180">
      <template #default="scope">
        <v-popover effect="light" trigger="hover" placement="top" width="auto">
          <template #default>
            <div>name: {{ scope.row.name }}</div>
            <div>address: {{ scope.row.address }}</div>
          </template>
          <template #reference>
            <v-tag>{{ scope.row.name }}</v-tag>
          </template>
        </v-popover>
      </template>
    </v-table-column>
    <!-- @vue-generic {User} -->
    <v-table-column label="Operations">
      <template #default="scope">
        <v-button size="small" @click="handleEdit(scope.$index, scope.row)">
          Edit
        </v-button>
        <v-button
          size="small"
          type="danger"
          @click="handleDelete(scope.$index, scope.row)"
        >
          Delete
        </v-button>
      </template>
    </v-table-column>
  </v-table>
</template>

<script lang="ts" setup>
import { VButton, VIcon, VPopover, VTable, VTableColumn, VTag } from '@veyra-ui/theme-soft-relief'
import { Timer } from '@element-plus/icons-vue'

interface User {
  date: string
  name: string
  address: string
}

const handleEdit = (index: number, row: User) => {
  console.log(index, row)
}
const handleDelete = (index: number, row: User) => {
  console.log(index, row)
}

const tableData: User[] = [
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
