<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" plain @click="dialogTableVisible = true">
      Open a Table nested Dialog
    </v-button>

    <v-button class="!ml-0" plain @click="dialogFormVisible = true">
      Open a Form nested Dialog
    </v-button>
  </div>

  <v-dialog v-model="dialogTableVisible" title="Shipping address" width="800">
    <v-table :data="gridData">
      <v-table-column property="date" label="Date" width="150" />
      <v-table-column property="name" label="Name" width="200" />
      <v-table-column property="address" label="Address" />
    </v-table>
  </v-dialog>

  <v-dialog v-model="dialogFormVisible" title="Shipping address" width="500">
    <v-form :model="form">
      <v-form-item label="Promotion name" :label-width="formLabelWidth">
        <v-input v-model="form.name" autocomplete="off" />
      </v-form-item>
      <v-form-item label="Zones" :label-width="formLabelWidth">
        <v-select v-model="form.region" placeholder="Please select a zone">
          <v-option label="Zone No.1" value="shanghai" />
          <v-option label="Zone No.2" value="beijing" />
        </v-select>
      </v-form-item>
    </v-form>
    <template #footer>
      <div class="dialog-footer">
        <v-button @click="dialogFormVisible = false">Cancel</v-button>
        <v-button type="primary" @click="dialogFormVisible = false">
          Confirm
        </v-button>
      </div>
    </template>
  </v-dialog>
</template>

<script lang="ts" setup>
import { VButton, VDialog, VForm, VFormItem, VInput, VOption, VSelect, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
import { reactive, ref } from 'vue'

const dialogTableVisible = ref(false)
const dialogFormVisible = ref(false)
const formLabelWidth = '140px'

const form = reactive({
  name: '',
  region: '',
  date1: '',
  date2: '',
  delivery: false,
  type: [],
  resource: '',
  desc: '',
})

const gridData = [
  {
    date: '2016-05-02',
    name: 'John Smith',
    address: 'No.1518,  Jinshajiang Road, Putuo District',
  },
  {
    date: '2016-05-04',
    name: 'John Smith',
    address: 'No.1518,  Jinshajiang Road, Putuo District',
  },
  {
    date: '2016-05-01',
    name: 'John Smith',
    address: 'No.1518,  Jinshajiang Road, Putuo District',
  },
  {
    date: '2016-05-03',
    name: 'John Smith',
    address: 'No.1518,  Jinshajiang Road, Putuo District',
  },
]
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
