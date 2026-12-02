<template>
  <v-button type="primary" @click="drawer = true"> open </v-button>

  <v-drawer v-model="drawer" title="I'm outer Drawer" size="50%">
    <div>
      <v-button @click="innerDrawer = true">Click me!</v-button>
      <v-drawer
        v-model="innerDrawer"
        title="I'm inner Drawer"
        :append-to-body="true"
        :before-close="handleClose"
      >
        <p>_(:зゝ∠)_</p>
      </v-drawer>
    </div>
  </v-drawer>
</template>

<script lang="ts" setup>
import { VButton, VDrawer, VMessageBox } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'


const drawer = ref(false)
const innerDrawer = ref(false)

const handleClose = (done: () => void) => {
  VMessageBox.confirm('You still have unsaved data, proceed?')
    .then(() => {
      done()
    })
    .catch(() => {
      // catch error
    })
}
</script>
