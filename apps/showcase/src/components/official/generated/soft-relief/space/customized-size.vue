<template>
  <v-slider v-model="size" />
  <v-space wrap :size="size">
    <v-card v-for="i in 2" :key="i" class="box-card" style="width: 250px">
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
</template>

<script lang="ts" setup>
import { VButton, VCard, VSlider, VSpace } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

const size = ref(20)
</script>
