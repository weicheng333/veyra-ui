<template>
  <v-space :size="size" :spacer="spacer">
    <div v-for="i in 2" :key="i">
      <v-button> button {{ i }} </v-button>
    </div>
  </v-space>
</template>

<script lang="ts" setup>
import { VButton, VDivider, VSpace } from '@veyra-ui/theme-soft-relief'
import { h, ref } from 'vue'


const size = ref(10)
const spacer = h(VDivider, { direction: 'vertical' })
</script>
