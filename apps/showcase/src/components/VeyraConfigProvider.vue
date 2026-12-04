<template>
  <VConfigProvider :locale="epLocale">
    <slot />
  </VConfigProvider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import { VConfigProvider } from '@veyra-ui/theme-soft-relief/config-provider'

const { locale } = useI18n()
const epLocale = computed(() => (locale.value === 'zh-CN' ? zhCn : en))
</script>
