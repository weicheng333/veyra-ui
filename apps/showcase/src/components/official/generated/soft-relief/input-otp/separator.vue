<template>
  <div class="demo-input-otp">
    <v-input-otp separator="/" />
    <v-input-otp :separator="castSeparator" />
    <v-input-otp>
      <template #separator>•</template>
    </v-input-otp>
  </div>
</template>

<script setup lang="ts">
import { VInputOtp } from '@veyra-ui/theme-soft-relief'
import { h } from 'vue'

const castSeparator = (index: number) => {
  return index & 1 ? h('span', null, '—') : ''
}
</script>

<style scoped>
.demo-input-otp {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
