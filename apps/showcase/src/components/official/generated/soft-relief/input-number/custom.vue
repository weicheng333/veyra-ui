<template>
  <v-space direction="vertical">
    <v-space>
      <v-input-number v-model="num" />
      <v-input-number v-model="num">
        <template #decrease-icon>
          <v-icon>
            <ArrowDown />
          </v-icon>
        </template>
        <template #increase-icon>
          <v-icon>
            <ArrowUp />
          </v-icon>
        </template>
      </v-input-number>
    </v-space>
    <v-space>
      <v-input-number v-model="num" controls-position="right" />
      <v-input-number v-model="num" controls-position="right">
        <template #decrease-icon>
          <v-icon>
            <Minus />
          </v-icon>
        </template>
        <template #increase-icon>
          <v-icon>
            <Plus />
          </v-icon>
        </template>
      </v-input-number>
    </v-space>
  </v-space>
</template>

<script lang="ts" setup>
import { VIcon, VInputNumber, VSpace } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { ArrowDown, ArrowUp, Minus, Plus } from '@element-plus/icons-vue'

const num = ref(1)
</script>
