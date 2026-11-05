<template>
  <div class="page-wrap">
    <div class="breadcrumb"><RouterLink to="/explore">{{ t('shell.library') }}</RouterLink> <span>/</span> {{ t('catalog.breadcrumbThemes') }}</div>
    <section class="catalog-hero">
      <div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> {{ t('catalog.eyebrow') }}</div>
        <h1>{{ t('catalog.heroTitleA') }}<br /><em>{{ t('catalog.heroTitleB') }}</em></h1>
        <p class="lead">{{ t('catalog.lead') }}</p>
        <div class="hero-stats"><div><strong>01</strong><span>{{ t('catalog.statAvailable') }}</span></div><div><strong>03</strong><span>{{ t('catalog.statLayers') }}</span></div><div><strong>V1</strong><span>{{ t('catalog.statFoundation') }}</span></div></div>
      </div>
      <div class="hero-art" aria-label="Flat smoked glass material preview">
        <div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div>
        <div class="art-glass-card art-card-back"></div>
        <div class="art-glass-card art-card-front"><div class="art-card-top"><span>FSG / 05</span><span class="art-status">● {{ t('catalog.artMaterial') }}</span></div><div class="art-symbol">◈</div><div class="art-card-bottom"><strong>{{ t('catalog.artTitle') }}</strong><small>{{ t('catalog.artSub') }}</small></div></div>
        <div class="art-caption">{{ t('catalog.artCaption') }}</div>
      </div>
    </section>

    <section class="section-head"><div><div class="eyebrow">{{ t('catalog.curatedThemes') }}</div><h2>{{ t('catalog.chooseTitle') }}</h2><p>{{ t('catalog.chooseBody') }}</p></div><span class="count-pill">{{ t('catalog.countPill') }}</span></section>

    <section class="theme-grid">
      <article class="theme-card featured-theme">
        <div class="theme-card-visual">
          <div class="visual-label">{{ t('catalog.themeSlot') }} <span>{{ t('common.available') }}</span></div>
          <div class="mini-showcase">
            <div class="mini-pill"><b class="mini-alexa">alexa</b><span>{{ t('catalog.alexaAction') }}</span></div>
            <div class="mini-card"><div><span class="mini-dot"></span> {{ t('catalog.connected') }}</div><strong>{{ t('catalog.livingRoom') }}</strong><small>{{ t('catalog.deviceOverview') }}</small></div>
            <div class="mini-chip">{{ t('catalog.v5Material') }}</div>
          </div>
          <div class="visual-corner">{{ t('catalog.cornerLabel') }}</div>
        </div>
        <div class="theme-card-body">
          <div class="theme-meta"><span class="theme-category">{{ t('catalog.themeCategory') }}</span><span>v0.2.0</span></div>
          <h3>{{ t('catalog.themeTitle') }}</h3>
          <p>{{ t('catalog.themeDesc') }}</p>
          <div class="theme-tags"><span>{{ t('catalog.tagFlat') }}</span><span>{{ t('catalog.tagDiagonal') }}</span><span>{{ t('catalog.tagDark') }}</span></div>
          <RouterLink class="text-link" to="/themes/flat-smoked-glass-v5">{{ t('common.explore') }} <span>↗</span></RouterLink>
        </div>
      </article>
      <article class="theme-card coming-card">
        <div class="coming-visual"><div class="coming-mark">＋</div><span>{{ t('catalog.comingSlot') }}</span></div>
        <div class="theme-card-body"><div class="theme-meta"><span class="theme-category">{{ t('catalog.nextRelease') }}</span><span>—</span></div><h3>{{ t('catalog.comingTitle') }}</h3><p>{{ t('catalog.comingDesc') }}</p><div class="theme-tags"><span>{{ t('catalog.tagPackages') }}</span><span>{{ t('catalog.tagShared') }}</span></div><span class="text-link muted-link">{{ t('catalog.plannedLater') }}</span></div>
      </article>
    </section>

    <section class="principles-strip"><div><span class="principle-number">01</span><strong>{{ t('catalog.principle1Title') }}</strong><p>{{ t('catalog.principle1Body') }}</p></div><div><span class="principle-number">02</span><strong>{{ t('catalog.principle2Title') }}</strong><p>{{ t('catalog.principle2Body') }}</p></div><div><span class="principle-number">03</span><strong>{{ t('catalog.principle3Title') }}</strong><p>{{ t('catalog.principle3Body') }}</p></div></section>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>
