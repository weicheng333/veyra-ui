<template>
  <div class="page-wrap theme-detail-page">
    <div class="breadcrumb"><RouterLink to="/themes">{{ t('detail.breadcrumbThemes') }}</RouterLink> <span>/</span> {{ t('detail.breadcrumbName') }}</div>
    <section class="detail-hero">
      <div><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('detail.eyebrow') }}</div><h1>{{ t('detail.titleA') }}<br /><em>{{ t('detail.titleB') }}</em></h1><p class="lead">{{ t('detail.lead') }}</p><div class="detail-actions"><RouterLink class="primary-link" to="/themes/flat-smoked-glass-v5/components">{{ t('detail.exploreComponents') }} <span>↗</span></RouterLink><RouterLink class="secondary-link" to="/guides/component-adapters">{{ t('detail.integrationGuide') }} ↗</RouterLink></div></div>
      <div class="detail-preview"><div class="preview-kicker">{{ t('detail.previewKicker') }} <span>V5.1</span></div><div class="dsg-glass dsg-glass--pill dsg-button--v5 preview-button"><b class="mini-alexa">alexa</b><span>{{ t('catalog.alexaAction') }}</span></div><div class="preview-foot"><span>{{ t('detail.previewFootTL') }}</span><span>{{ t('detail.previewFootBR') }}</span></div></div>
    </section>

    <section class="spec-overview">
      <div class="spec-intro"><div class="eyebrow">{{ t('detail.materialDna') }}</div><h2>{{ t('detail.specTitleA') }}<br /><em>{{ t('detail.specTitleB') }}</em></h2><p>{{ t('detail.specLead') }}</p></div>
      <div class="spec-list"><div><span class="spec-index">01</span><div><strong>{{ t('detail.spec1Title') }}</strong><p>{{ t('detail.spec1Body') }}</p></div><code>135°</code></div><div><span class="spec-index">02</span><div><strong>{{ t('detail.spec2Title') }}</strong><p>{{ t('detail.spec2Body') }}</p></div><code>4 RADIALS</code></div><div><span class="spec-index">03</span><div><strong>{{ t('detail.spec3Title') }}</strong><p>{{ t('detail.spec3Body') }}</p></div><code>NO BLUR</code></div></div>
    </section>

    <section class="install-band"><div><div class="eyebrow">{{ t('detail.installTheme') }}</div><h2>{{ t('detail.installTitle') }}</h2><p>{{ t('detail.installBody') }}</p></div><div class="install-command"><code>pnpm add @veyra-ui/theme-flat-smoked-glass</code><button @click="copyInstall">{{ copied ? t('common.copied') : t('common.copy') }}</button></div></section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const copied = ref(false)

async function copyInstall() {
  try { await navigator.clipboard.writeText('pnpm add @veyra-ui/theme-flat-smoked-glass'); copied.value = true; window.setTimeout(() => copied.value = false, 1400) } catch { copied.value = false }
}
</script>
