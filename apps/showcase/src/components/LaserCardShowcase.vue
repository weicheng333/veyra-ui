<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { applyThemeLaserGlow } from '@veyra-ui/theme-flat-glass/capabilities'
import '@veyra-ui/theme-flat-glass/capabilities/css'

const { locale } = useI18n()
const cardEl = ref<HTMLElement>()
let handle: ReturnType<typeof applyThemeLaserGlow> | undefined

onMounted(() => {
  if (cardEl.value) handle = applyThemeLaserGlow(cardEl.value)
})

onBeforeUnmount(() => {
  handle?.()
})
</script>

<template>
  <div
    ref="cardEl"
    class="laser-demo fg-card"
    role="img"
    tabindex="0"
    :aria-label="locale === 'zh-CN' ? '表面扫光样张' : 'Surface shine specimen'"
    @click="handle?.trigger?.()"
  ></div>
</template>

<style scoped>
.laser-demo:focus-visible { outline: none; box-shadow: var(--fg-glass-background), var(--fg-focus-soft); }
</style>
