<template>
  <v-space>
    <v-input-number v-model="num" :min="1" :max="10">
      <template #prefix>
        <span>￥</span>
      </template>
    </v-input-number>
    <v-input-number v-model="num" :min="1" :max="10">
      <template #suffix>
        <span>RMB</span>
      </template>
    </v-input-number>
  </v-space>
</template>

<script lang="ts" setup>
import { VInputNumber, VSpace } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const num = ref(1)
</script>
