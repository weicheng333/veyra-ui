<template>
  <v-button v-popover-directive="popoverRef" v-click-outside="onClickOutside">
    Click me
  </v-button>

  <v-popover
    ref="popoverRef"
    trigger="click"
    title="With title"
    virtual-triggering
    persistent
  >
    <span> Some content </span>
  </v-popover>
</template>

<script setup lang="ts">
import { VButton, VPopover, VPopoverDirective as vPopoverDirective } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import { ClickOutside as vClickOutside } from 'element-plus'

import type { PopoverInstance } from 'element-plus'

const popoverRef = ref<PopoverInstance>()
const onClickOutside = () => {
  popoverRef.value?.hide()
}
</script>
