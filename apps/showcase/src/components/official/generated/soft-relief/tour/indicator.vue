<template>
  <v-button type="primary" @click="open = true">Begin Tour</v-button>

  <v-divider />

  <v-space>
    <v-button ref="ref1">Upload</v-button>
    <v-button ref="ref2" type="primary">Save</v-button>
    <v-button ref="ref3" :icon="MoreFilled" />
  </v-space>

  <v-tour v-model="open">
    <v-tour-step
      :target="ref1?.$el"
      title="Upload File"
      description="Put you files here."
    />
    <v-tour-step
      :target="ref2?.$el"
      title="Save"
      description="Save your changes"
    />
    <v-tour-step
      :target="ref3?.$el"
      title="Other Actions"
      description="Click to see other"
    />
    <template #indicators="{ current, total }">
      <span>{{ current + 1 }} / {{ total }}</span>
    </template>
  </v-tour>
</template>

<script setup lang="ts">
import { VButton, VDivider, VSpace, VTour, VTourStep } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { MoreFilled } from '@element-plus/icons-vue'

import type { ButtonInstance } from 'element-plus'

const ref1 = ref<ButtonInstance>()
const ref2 = ref<ButtonInstance>()
const ref3 = ref<ButtonInstance>()

const open = ref(false)
</script>
