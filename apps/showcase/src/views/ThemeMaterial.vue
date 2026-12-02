<template>
  <div class="page-wrap docs-page material-page">
    <div class="breadcrumb">
      <RouterLink to="/themes">{{ t('detail.breadcrumbThemes') }}</RouterLink>
      <span>/</span>
      <RouterLink :to="themePath">{{ t('detail.breadcrumbName') }}</RouterLink>
      <span>/</span>
      {{ t('material.breadcrumb') }}
    </div>

    <div class="docs-hero">
      <div class="eyebrow"><span class="eyebrow-line"></span> {{ t('material.eyebrow') }}</div>
      <h1>{{ t('material.titleA') }} <em>{{ t('material.titleB') }}</em></h1>
      <p class="lead">{{ t('material.lead') }}</p>
      <div class="detail-actions">
        <RouterLink class="primary-link" :to="themePath">{{ t('detail.exploreComponents') }} <span>↖</span></RouterLink>
      </div>
    </div>

    <section class="docs-section">
      <div class="eyebrow">{{ t('material.namingEyebrow') }}</div>
      <h2>{{ t('material.namingTitle') }}</h2>
      <p>{{ t('material.namingBody') }}</p>
      <div class="material-reasons">
        <article class="fg-surface material-reason"><span>SOLID</span><h3>{{ t('material.solidTitle') }}</h3><p>{{ t('material.solidBody') }}</p></article>
        <article class="fg-surface material-reason"><span>SMOKED</span><h3>{{ t('material.smokedTitle') }}</h3><p>{{ t('material.smokedBody') }}</p></article>
        <article class="fg-surface material-reason"><span>GLASS</span><h3>{{ t('material.glassTitle') }}</h3><p>{{ t('material.glassBody') }}</p></article>
      </div>
    </section>

    <section class="docs-section">
      <div class="eyebrow">{{ t('material.familyEyebrow') }}</div>
      <h2 class="title-nowrap">{{ t('material.familyTitle') }}</h2>
      <p>{{ t('material.familyBody') }}</p>
      <div class="family-grid">
        <article class="fg-surface fg-surface--spec">
          <span class="family-tag">SOLID SURFACE</span>
          <strong>{{ t('material.familySurfaceTitle') }}</strong>
          <p>{{ t('material.familySurfaceBody') }}</p>
          <code>.fg-surface</code>
        </article>
        <article class="fg-surface fg-surface--spec">
          <span class="family-tag">SMOKED GLASS</span>
          <strong>{{ t('material.familyGlassTitle') }}</strong>
          <p>{{ t('material.familyGlassBody') }}</p>
          <code>.fg-card · .fg-button · .fg-panel</code>
        </article>
      </div>
    </section>

    <section class="docs-section">
      <div class="eyebrow">{{ t('detail.materialDna') }}</div>
      <h2 class="title-nowrap">{{ t('detail.specTitleA') }} <em>{{ t('detail.specTitleB') }}</em></h2>
      <p class="material-essay">{{ t('material.layersBody') }}</p>
    </section>

  </div>
</template>

<script setup lang="ts">
import '../styles/flat-glass'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const themePath = '/themes/flat-glass/components'

</script>
