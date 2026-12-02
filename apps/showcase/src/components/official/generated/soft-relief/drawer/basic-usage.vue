<template>
  <v-radio-group v-model="direction">
    <v-radio value="ltr">left to right</v-radio>
    <v-radio value="rtl">right to left</v-radio>
    <v-radio value="ttb">top to bottom</v-radio>
    <v-radio value="btt">bottom to top</v-radio>
  </v-radio-group>

  <v-button type="primary" style="margin-left: 16px" @click="drawer = true">
    open
  </v-button>
  <v-button type="primary" style="margin-left: 16px" @click="drawer2 = true">
    with footer
  </v-button>

  <v-drawer
    v-model="drawer"
    title="I am the title"
    :direction="direction"
    :before-close="handleClose"
  >
    <span>Hi, there!</span>
  </v-drawer>
  <v-drawer v-model="drawer2" :direction="direction">
    <template #header>
      <h4>set title by slot</h4>
    </template>
    <template #default>
      <div>
        <v-radio v-model="radio1" value="Option 1" size="large">
          Option 1
        </v-radio>
        <v-radio v-model="radio1" value="Option 2" size="large">
          Option 2
        </v-radio>
      </div>
    </template>
    <template #footer>
      <div style="flex: auto">
        <v-button @click="cancelClick">cancel</v-button>
        <v-button type="primary" @click="confirmClick">confirm</v-button>
      </div>
    </template>
  </v-drawer>
</template>

<script lang="ts" setup>
import { VButton, VDrawer, VMessageBox, VRadio, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'


import type { DrawerProps } from 'element-plus'

const drawer = ref(false)
const drawer2 = ref(false)
const direction = ref<DrawerProps['direction']>('rtl')
const radio1 = ref('Option 1')
const handleClose = (done: () => void) => {
  VMessageBox.confirm('Are you sure you want to close this?')
    .then(() => {
      done()
    })
    .catch(() => {
      // catch error
    })
}
function cancelClick() {
  drawer2.value = false
}
function confirmClick() {
  VMessageBox.confirm(`Are you confirm to chose ${radio1.value} ?`)
    .then(() => {
      drawer2.value = false
    })
    .catch(() => {
      // catch error
    })
}
</script>
