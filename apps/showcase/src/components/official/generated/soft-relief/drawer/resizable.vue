<template>
  <v-radio-group v-model="direction" @change="drawer = true">
    <v-radio-button value="ttb">top</v-radio-button>
    <v-radio-button value="rtl">right</v-radio-button>
    <v-radio-button value="btt">bottom</v-radio-button>
    <v-radio-button value="ltr">left</v-radio-button>
  </v-radio-group>

  <v-drawer v-model="drawer" :direction="direction" resizable>
    This is drawer content.
  </v-drawer>
</template>

<script lang="ts" setup>
import { VDrawer, VRadioButton, VRadioGroup } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'

import type { DrawerProps } from 'element-plus'

const direction = ref<DrawerProps['direction']>()
const drawer = ref(false)
</script>
