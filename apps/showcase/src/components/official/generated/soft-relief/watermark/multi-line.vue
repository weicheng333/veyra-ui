<script setup lang="ts">
import { VWatermark } from '@veyra-ui/theme-soft-relief'
import { reactive, watch } from 'vue'
import { onBeforeUnmount as _veyraUnmounted, onMounted as _veyraMounted, ref as _veyraRef } from 'vue'
const _readVeyraDark = () => typeof document !== 'undefined' && document.documentElement.dataset.theme !== 'light'
const isDark = _veyraRef(_readVeyraDark())
let _veyraThemeObserver: MutationObserver | null = null
_veyraMounted(() => {
  isDark.value = _readVeyraDark()
  _veyraThemeObserver = new MutationObserver(() => { isDark.value = _readVeyraDark() })
  _veyraThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})
_veyraUnmounted(() => _veyraThemeObserver?.disconnect())

const font = reactive({
  color: 'rgba(0, 0, 0, .15)',
})

watch(
  isDark,
  () => {
    font.color = isDark.value
      ? 'rgba(255, 255, 255, .15)'
      : 'rgba(0, 0, 0, .15)'
  },
  {
    immediate: true,
  }
)
</script>

<template>
  <v-watermark :font="font" :content="['Element+', 'Element Plus']">
    <div style="height: 500px" />
  </v-watermark>
</template>
