<template>
  <div class="page-wrap docs-page">
    <div class="breadcrumb">{{ t('platforms.breadcrumbDoc') }} <span>/</span> {{ t('platforms.breadcrumbUsage') }}</div>
    <div class="docs-hero"><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('platforms.eyebrow') }}</div><h1>{{ t('platforms.titleA') }} <em>{{ t('platforms.titleB') }}</em></h1><p class="lead">{{ t('platforms.lead') }}</p></div>

    <!-- The page only answers one question: which platforms are satisfied.
         Glass cards group them by stack; each card states its support status. -->
    <section class="docs-section">
      <div class="platform-cards">
        <article class="fg-card platform-card">
          <div class="platform-card-head"><span class="platform-mark">CSS</span><span class="platform-tag">{{ t('platforms.groupNativeTag') }}</span></div>
          <h3>{{ t('platforms.groupNative') }}</h3>
          <p>{{ t('platforms.groupNativeBody') }}</p>
          <span class="status-label implemented">{{ t('platforms.groupNativeStatus') }}</span>
        </article>

        <article class="fg-card platform-card">
          <div class="platform-card-head"><span class="platform-mark">VUE</span><span class="platform-tag">{{ t('platforms.groupVueTag') }}</span></div>
          <h3>{{ t('platforms.groupVue') }}</h3>
          <p>{{ t('platforms.groupVueBody') }}</p>
          <ul class="platform-adapter-list">
            <li><span>Element Plus</span><span class="status-label implemented">{{ t('platforms.adapterReady') }}</span></li>
            <li><span>Arco Design Vue</span><span class="status-label implemented">{{ t('platforms.adapterReady') }}</span></li>
          </ul>
        </article>

        <article class="fg-card platform-card">
          <div class="platform-card-head"><span class="platform-mark">RE</span><span class="platform-tag">{{ t('platforms.groupReactTag') }}</span></div>
          <h3>{{ t('platforms.groupReact') }}</h3>
          <p>{{ t('platforms.groupReactBody') }}</p>
          <ul class="platform-adapter-list">
            <li><span>{{ t('platforms.reactCssRow') }}</span><span class="status-label implemented">{{ t('platforms.groupNativeStatus') }}</span></li>
            <li><span>{{ t('platforms.reactAdapterRow') }}</span><span class="status-label planned">{{ t('platforms.plannedLabel') }}</span></li>
          </ul>
        </article>
      </div>
    </section>
  </div>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
