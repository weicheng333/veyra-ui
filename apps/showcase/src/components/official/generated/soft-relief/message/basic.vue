<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" :plain="true" @click="open">
      Show message
    </v-button>
    <v-button class="!ml-0" :plain="true" @click="openVn">VNode</v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VMessage } from '@veyra-ui/theme-soft-relief'
import { h } from 'vue'


const open = () => {
  VMessage('This is a message.')
}

const openVn = () => {
  VMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, 'Message can be '),
      h('i', { style: 'color: teal' }, 'VNode'),
    ]),
  })
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
