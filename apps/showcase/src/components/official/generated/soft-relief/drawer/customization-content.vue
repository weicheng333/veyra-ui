<template>
  <v-button text @click="table = true">
    Open Drawer with nested table
  </v-button>
  <v-button text @click="dialog = true">
    Open Drawer with nested form
  </v-button>
  <v-drawer
    v-model="table"
    title="I have a nested table inside!"
    direction="rtl"
    size="50%"
  >
    <v-table :data="gridData">
      <v-table-column property="date" label="Date" width="150" />
      <v-table-column property="name" label="Name" width="200" />
      <v-table-column property="address" label="Address" />
    </v-table>
  </v-drawer>

  <v-drawer
    v-model="dialog"
    title="I have a nested form inside!"
    :before-close="handleClose"
    direction="ltr"
    class="demo-drawer"
  >
    <div class="demo-drawer__content">
      <v-form :model="form">
        <v-form-item label="Name" :label-width="formLabelWidth">
          <v-input v-model="form.name" autocomplete="off" />
        </v-form-item>
        <v-form-item label="Area" :label-width="formLabelWidth">
          <v-select
            v-model="form.region"
            placeholder="Please select activity area"
          >
            <v-option label="Area1" value="shanghai" />
            <v-option label="Area2" value="beijing" />
          </v-select>
        </v-form-item>
      </v-form>
      <div class="demo-drawer__footer">
        <v-button @click="cancelForm">Cancel</v-button>
        <v-button type="primary" :loading="loading" @click="onClick">
          {{ loading ? 'Submitting ...' : 'Submit' }}
        </v-button>
      </div>
    </div>
  </v-drawer>
</template>

<script lang="ts" setup>
import { VButton, VDrawer, VForm, VFormItem, VInput, VMessageBox, VOption, VSelect, VTable, VTableColumn } from '@veyra-ui/theme-soft-relief'
import { reactive, ref } from 'vue'


const formLabelWidth = '80px'
let timer

const table = ref(false)
const dialog = ref(false)
const loading = ref(false)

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
    name: 'Peter Parker',
    address: 'Queens, New York City',
  },
  {
    date: '2016-05-04',
    name: 'Peter Parker',
    address: 'Queens, New York City',
  },
  {
    date: '2016-05-01',
    name: 'Peter Parker',
    address: 'Queens, New York City',
  },
  {
    date: '2016-05-03',
    name: 'Peter Parker',
    address: 'Queens, New York City',
  },
]

const onClick = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    dialog.value = false
  }, 400)
}

const handleClose = (done) => {
  if (loading.value) {
    return
  }
  VMessageBox.confirm('Do you want to submit?')
    .then(() => {
      loading.value = true
      timer = setTimeout(() => {
        done()
        // 动画关闭需要一定的时间
        setTimeout(() => {
          loading.value = false
        }, 400)
      }, 2000)
    })
    .catch(() => {
      // catch error
    })
}

const cancelForm = () => {
  loading.value = false
  dialog.value = false
  clearTimeout(timer)
}
</script>
