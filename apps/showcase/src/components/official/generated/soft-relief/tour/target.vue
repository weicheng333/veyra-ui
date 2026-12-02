<template>
  <v-button type="primary" @click="open = true">Begin Tour</v-button>

  <v-divider />

  <v-space>
    <v-button id="btn1">Upload</v-button>
    <v-button id="btn2" type="primary">Save</v-button>
    <v-button ref="btnRef" :icon="MoreFilled" />
  </v-space>

  <v-tour v-model="open">
    <v-tour-step
      target="#btn1"
      title="Upload File"
      description="Put you files here."
    />
    <v-tour-step :target="el" title="Save" description="Save your changes" />
    <v-tour-step
      :target="btnRef?.$el"
      title="Other Actions"
      description="Click to see other"
    />
  </v-tour>
</template>

<script setup lang="ts">
import { VButton, VDivider, VSpace, VTour, VTourStep } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { MoreFilled } from '@element-plus/icons-vue'

import type { ButtonInstance } from 'element-plus'

const el = () => document.querySelector<HTMLElement>('#btn2')
const btnRef = ref<ButtonInstance>()

const open = ref(false)
</script>
