<script lang="ts" setup>
import { VCard, VConfigProvider, VDivider, VRadio, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { reactive } from 'vue'

import type { CardConfigContext } from 'element-plus'

const config = reactive<CardConfigContext>({
  shadow: 'always',
})
</script>

<template>
  Shadow:
  <div class="flex flex-col justify-center">
    <v-radio-group v-model="config.shadow">
      <v-radio value="always">always</v-radio>
      <v-radio value="hover">hover</v-radio>
      <v-radio value="never">never</v-radio>
    </v-radio-group>
    <v-divider />
    <v-config-provider :card="config">
      <v-card>Card desu!</v-card>
    </v-config-provider>
  </div>
</template>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-col { flex-direction: column; align-items: stretch; }
.justify-center { justify-content: center; }
</style>
