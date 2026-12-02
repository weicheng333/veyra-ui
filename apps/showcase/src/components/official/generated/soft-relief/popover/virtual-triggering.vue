<template>
  <v-button ref="buttonRef" v-click-outside="onClickOutside">
    Click me
  </v-button>

  <v-popover
    ref="popoverRef"
    :virtual-ref="buttonRef"
    trigger="click"
    title="With title"
    virtual-triggering
  >
    <span> Some content </span>
  </v-popover>
</template>

<script setup lang="ts">
import { VButton, VPopover } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { ClickOutside as vClickOutside } from 'element-plus'

import type { PopoverInstance } from 'element-plus'

const buttonRef = ref()
const popoverRef = ref<PopoverInstance>()
const onClickOutside = () => {
  popoverRef.value?.hide()
}
</script>
