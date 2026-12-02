<template>
  <div>
    <div style="margin-bottom: 15px">
      direction:
      <v-radio v-model="direction" value="horizontal">horizontal</v-radio>
      <v-radio v-model="direction" value="vertical">vertical</v-radio>
    </div>
    <div style="margin-bottom: 15px">
      fillRatio:<v-slider v-model="fillRatio" />
    </div>
    <v-space
      fill
      wrap
      :fill-ratio="fillRatio"
      :direction="direction"
      style="width: 100%"
    >
      <v-card v-for="i in 5" :key="i" class="box-card">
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
  </div>
</template>

<script lang="ts" setup>
import { VButton, VCard, VRadio, VSlider, VSpace } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { SpaceInstance } from 'element-plus'

const direction = ref<SpaceInstance['direction']>('horizontal')
const fillRatio = ref(30)
</script>
