<template>
  <div class="flex flex-wrap gap-1">
    <v-button class="!ml-0" :plain="true" @click="openMsg()"> Top </v-button>
    <v-button class="!ml-0" :plain="true" @click="openMsg('top-left')">
      Top Left
    </v-button>
    <v-button class="!ml-0" :plain="true" @click="openMsg('top-right')">
      Top Right
    </v-button>
    <v-button class="!ml-0" :plain="true" @click="openMsg('bottom')">
      Bottom
    </v-button>
    <v-button class="!ml-0" :plain="true" @click="openMsg('bottom-left')">
      Bottom Left
    </v-button>
    <v-button class="!ml-0" :plain="true" @click="openMsg('bottom-right')">
      Bottom Right
    </v-button>
  </div>
</template>

<script lang="ts" setup>
import { VButton, VMessage } from '@veyra-ui/theme-soft-relief'
import type { MessagePlacement, MessageType } from 'element-plus'

let topCount = 0
let bottomCount = 0
let topLeftCount = 0
let topRightCount = 0
let bottomLeftCount = 0
let bottomRightCount = 0

const openMsg = (placement: MessagePlacement = 'top') => {
  let count = 0
  let type: MessageType = 'success'

  switch (placement) {
    case 'top':
      count = ++topCount
      type = 'success'
      break
    case 'bottom':
      count = ++bottomCount
      type = 'warning'
      break
    case 'top-left':
      count = ++topLeftCount
      type = 'info'
      break
    case 'top-right':
      count = ++topRightCount
      type = 'primary'
      break
    case 'bottom-left':
      count = ++bottomLeftCount
      type = 'warning'
      break
    case 'bottom-right':
      count = ++bottomRightCount
      type = 'error'
      break
  }

  VMessage({
    message: `This is a message from the ${placement} ${count}`,
    type,
    placement,
  })
}
</script>

<style scoped>
.\!ml-0 { margin-left: 0 !important; }
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-wrap { flex-wrap: wrap; }
.gap-1 { gap: 4px; }
</style>
