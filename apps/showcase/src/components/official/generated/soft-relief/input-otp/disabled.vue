<template>
  <div class="demo-input-otp">
    <div class="type-wrap">
      <p>Disabled</p>
      <v-input-otp v-model="otp1" disabled />
      <v-input-otp v-model="otp1" disabled type="filled" />
      <v-input-otp v-model="otp1" disabled type="underlined" />
    </div>
    <div class="type-wrap">
      <p>Readonly</p>
      <v-input-otp v-model="otp2" readonly />
      <v-input-otp v-model="otp2" readonly type="filled" />
      <v-input-otp v-model="otp2" readonly type="underlined" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { VInputOtp } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const otp1 = ref('123')
const otp2 = ref('456')
</script>

<style scoped>
.demo-input-otp {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.type-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

p {
  margin-bottom: 8px;
  font-size: 14px;
  color: var(--el-text-color-secondary);
}
</style>
