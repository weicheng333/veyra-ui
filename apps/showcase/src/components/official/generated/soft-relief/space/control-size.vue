<template>
  <v-space direction="vertical" alignment="start" :size="30">
    <v-radio-group v-model="size">
      <v-radio value="large">Large</v-radio>
      <v-radio value="default">Default</v-radio>
      <v-radio value="small">Small</v-radio>
    </v-radio-group>

    <v-space wrap :size="size">
      <v-card v-for="i in 3" :key="i" class="box-card" style="width: 250px">
        <template #header>
          <div class="card-header">
            <span>Card name</span>
            <v-button class="button" text>Operation button</v-button>
          </div>
        </template>
        <div v-for="o in 4" :key="o" class="text item">
          {{ 'List item ' + o }}
        </div>
      </v-card>
    </v-space>
  </v-space>
</template>

<script lang="ts" setup>
import { VButton, VCard, VRadio, VRadioGroup, VSpace } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { ComponentSize } from 'element-plus'

const size = ref<ComponentSize>('default')
</script>
