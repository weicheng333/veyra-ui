<template>
  <div class="page-wrap docs-page">
    <div class="breadcrumb">{{ t('platforms.breadcrumbDoc') }} <span>/</span> {{ t('platforms.breadcrumbUsage') }}</div>
    <div class="docs-hero"><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('platforms.eyebrow') }}</div><h1>{{ t('platforms.titleA') }}<br /><em>{{ t('platforms.titleB') }}</em></h1><p class="lead">{{ t('platforms.lead') }}</p></div>
    <div class="notice-card"><span class="notice-icon">i</span><div><strong>{{ t('platforms.noticeTitle') }}</strong><p>{{ t('platforms.noticeBody') }}</p></div></div>

    <section class="docs-section"><div class="eyebrow">{{ t('platforms.sectionWebFoundations') }}</div><h2>{{ t('platforms.nativeCss') }}</h2><p>{{ t('platforms.nativeCssBody') }}</p><CodeBlock :title="t('platforms.installTheme')" :code="installCode"/><CodeBlock :title="t('platforms.useMaterial')" :code="cssCode"/></section>
    <section class="docs-section"><div class="eyebrow">{{ t('platforms.sectionVue') }}</div><h2>{{ t('platforms.vueTitle') }}</h2><p>{{ t('platforms.vueBody') }}</p><CodeBlock title="src/main.ts" :code="vueImportCode"/><CodeBlock title="Component.vue" :code="vueUsageCode"/></section>
    <section class="docs-section"><div class="eyebrow">{{ t('platforms.sectionReact') }}</div><h2>{{ t('platforms.reactTitle') }}</h2><p>{{ t('platforms.reactBody') }}</p><CodeBlock title="main.tsx" :code="reactCode"/></section>
    <section class="docs-section"><div class="eyebrow">{{ t('platforms.sectionFigma') }}</div><h2>{{ t('platforms.mapTokens') }}</h2><div class="platform-grid"><article><span class="platform-mark">F</span><h3>Figma</h3><p>{{ t('platforms.figmaBody') }}</p><span class="status-label planned">{{ t('platforms.mappingGuide') }}</span></article><article><span class="platform-mark">⌘</span><h3>SwiftUI</h3><p>{{ t('platforms.swiftBody') }}</p><span class="status-label planned">{{ t('platforms.mappingGuide') }}</span></article><article><span class="platform-mark">A</span><h3>Android Compose</h3><p>{{ t('platforms.composeBody') }}</p><span class="status-label planned">{{ t('platforms.mappingGuide') }}</span></article><article><span class="platform-mark">RN</span><h3>React Native</h3><p>{{ t('platforms.rnBody') }}</p><span class="status-label planned">{{ t('platforms.mappingGuide') }}</span></article></div></section>
    <section class="docs-section next-step-card"><div><div class="eyebrow">{{ t('platforms.next') }}</div><h2>{{ t('platforms.nextTitle') }}</h2><p>{{ t('platforms.nextBody') }}</p></div><RouterLink class="primary-link" to="/guides/component-adapters">{{ t('platforms.componentAdapters') }} ↗</RouterLink></section>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import CodeBlock from '../components/CodeBlock.vue'

const { t } = useI18n()

const installCode = `pnpm add @ui-design-system/theme-flat-smoked-glass`
const cssCode = computed(() => `<div class="dsg-glass dsg-glass--pill dsg-button--v5">\n  ${t('platforms.codeConnect')}\n</div>\n\n<div class="dsg-glass dsg-glass--card dsg-card--v1">\n  ${t('platforms.codeDeviceCard')}\n</div>`)
const vueImportCode = `import '@ui-design-system/theme-flat-smoked-glass/css'`
const vueUsageCode = computed(() => `<template>\n  <button class="dsg-glass dsg-glass--pill dsg-button--v5">\n    ${t('platforms.codeConnect')}\n  </button>\n</template>`)
const reactCode = computed(() => `import '@ui-design-system/theme-flat-smoked-glass/css'\n\nexport function DeviceCard() {\n  return (\n    <article className="dsg-glass dsg-glass--card dsg-card--v1">\n      ${t('platforms.codeDeviceCard')}\n    </article>\n  )\n}`)
</script>
