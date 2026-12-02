<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import TemplateReturnControl from '../components/TemplateReturnControl.vue'
import VeyraConfigProvider from '../components/VeyraConfigProvider.vue'
import MarginPortalScene from '../scenes/margin-portal/MarginPortalScene.vue'

const { locale } = useI18n()
</script>

<template>
  <VeyraConfigProvider>
    <MarginPortalScene fullscreen />
    <TemplateReturnControl
      :to="{ name: 'soft-relief-components', query: { section: 'page-templates' } }"
      variant="soft-relief"
      :label="locale === 'zh-CN' ? '返回页面模板' : 'Back to Page Templates'"
    />
  </VeyraConfigProvider>
</template>
