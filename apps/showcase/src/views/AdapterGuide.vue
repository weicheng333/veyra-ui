<template>
  <div class="page-wrap docs-page">
    <div class="breadcrumb">{{ t('platforms.breadcrumbDoc') }} <span>/</span> {{ t('adapters.breadcrumbAdapters') }}</div>
    <div class="docs-hero"><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('adapters.eyebrow') }}</div><h1>{{ t('adapters.titleA') }} <em>{{ t('adapters.titleB') }}</em></h1><p class="lead">{{ t('adapters.lead') }}</p></div>
    <div class="architecture-flow"><div class="flow-box"><span>01</span><strong>{{ t('adapters.flowLibrary') }}</strong><small>{{ t('adapters.flowLibrarySub') }}</small></div><b>＋</b><div class="flow-box flow-highlight"><span>02</span><strong>{{ t('adapters.flowAdapter') }}</strong><small>{{ t('adapters.flowAdapterSub') }}</small></div><b>＝</b><div class="flow-box"><span>03</span><strong>{{ t('adapters.flowStyled') }}</strong><small>{{ t('adapters.flowStyledSub') }}</small></div></div>

    <section class="docs-section"><div class="eyebrow">{{ t('adapters.sectionOther') }}</div><h2>{{ t('adapters.otherTitle') }}</h2><p>{{ t('adapters.otherBody') }}</p><div class="adapter-table"><div class="adapter-row adapter-head"><span>{{ t('adapters.thLibrary') }}</span><span>{{ t('adapters.thStatus') }}</span><span>{{ t('adapters.thImplementation') }}</span></div><div class="adapter-row"><strong>Element Plus</strong><span class="status-label implemented">{{ t('adapters.implemented') }}</span><span>{{ t('adapters.epImpl') }}</span></div><div class="adapter-row"><strong>Arco Design Vue</strong><span class="status-label implemented">{{ t('adapters.implemented') }}</span><span>{{ t('adapters.arcoImpl') }}</span></div><div class="adapter-row"><strong>Ant Design</strong><span class="status-label planned">{{ t('adapters.planned') }}</span><span>{{ t('adapters.antImpl') }}</span></div><div class="adapter-row"><strong>Naive UI</strong><span class="status-label planned">{{ t('adapters.planned') }}</span><span>{{ t('adapters.naiveImpl') }}</span></div><div class="adapter-row"><strong>Headless UI</strong><span class="status-label planned">{{ t('adapters.planned') }}</span><span>{{ t('adapters.headlessImpl') }}</span></div></div></section>

    <section class="docs-section">
      <div class="caution-card"><span class="notice-icon">!</span><div><strong>{{ t('adapters.cautionTitle') }}</strong><p>{{ t('adapters.cautionBody') }}</p></div></div>

      <!-- The visual-testing rule of the caution card, explained. Version
           ranges are documented in the theme detail quick-start instead. -->
      <div class="adapter-rules">
        <article class="fg-card platform-card">
          <h3>{{ t('adapters.ruleVisualTitle') }}</h3>
          <p>{{ t('adapters.ruleVisualBody') }}</p>
          <p class="rule-popup">{{ t('adapters.rulePopupBody') }}</p>
        </article>
      </div>
    </section>
  </div>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
