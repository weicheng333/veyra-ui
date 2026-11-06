<template>
  <a class="skip-link" href="#main-content">{{ t('a11y.skip') }}</a>
  <el-config-provider :locale="epLocale">
    <RouterView v-if="isLanding" />
    <SiteShell v-else />
  </el-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import SiteShell from './components/SiteShell.vue'

const { locale, t } = useI18n()
const route = useRoute()
const epLocale = computed(() => (locale.value === 'zh-CN' ? zhCn : en))
const isLanding = computed(() => route.meta.layout === 'landing')
</script>
