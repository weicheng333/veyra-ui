<template>
  <v-button ref="btnRef" type="primary" @click="open = true">
    Begin Tour
  </v-button>

  <v-tour v-model="open">
    <v-tour-step
      title="Center"
      description="Displayed in the center of screen."
    />
    <v-tour-step
      title="Right"
      description="On the right of target."
      placement="right"
      :target="btnRef?.$el"
    />
    <v-tour-step
      title="Top"
      description="On the top of target."
      placement="top"
      :target="btnRef?.$el"
    />
  </v-tour>
</template>

<script setup lang="ts">
import { VButton, VTour, VTourStep } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { ButtonInstance } from 'element-plus'

const btnRef = ref<ButtonInstance>()

const open = ref(false)
</script>
