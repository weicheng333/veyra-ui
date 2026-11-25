<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
</script>

<template>
  <div class="laser-demo fg-card fg-laser" role="img" tabindex="0" :aria-label="locale === 'zh-CN' ? '激光高光样张' : 'Laser highlight specimen'"></div>
</template>

<style scoped>
.laser-demo:focus-visible { outline: none; box-shadow: var(--fg-glass-background), var(--fg-focus-soft); }
</style>
