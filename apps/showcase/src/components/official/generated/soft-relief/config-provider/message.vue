<template>
  <div>
    <v-config-provider :message="config">
      <v-button @click="open">OPEN</v-button>
    </v-config-provider>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VConfigProvider, VMessage } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'


const config = reactive({
  max: 3,
  plain: true,
  placement: 'bottom',
})

const open = () => {
  VMessage('This is a message from bottom.')
}
</script>
