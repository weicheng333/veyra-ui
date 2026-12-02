<template>
  <div>
    <div style="margin-bottom: 15px">fill: <v-switch v-model="fill" /></div>
    <v-space :fill="fill" wrap>
      <v-card v-for="i in 3" :key="i" class="box-card">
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
import { VButton, VCard, VSpace, VSwitch } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const fill = ref(true)
</script>
