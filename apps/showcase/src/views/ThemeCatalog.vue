<template>
  <div class="page-wrap">
    <div class="breadcrumb"><RouterLink to="/explore">{{ t('shell.library') }}</RouterLink> <span>/</span> {{ t('catalog.breadcrumbThemes') }}</div>
    <section class="section-head"><div><div class="eyebrow">{{ t('catalog.curatedThemes') }}</div><h1>{{ t('catalog.chooseTitle') }}</h1><p>{{ t('catalog.chooseBody') }}</p></div><span class="count-pill">{{ t('catalog.countPill') }}</span></section>

    <section class="theme-grid">
      <article class="theme-card featured-theme">
        <div class="theme-card-visual">
          <div class="visual-label">{{ t('catalog.themeSlot') }} <span>{{ t('common.available') }}</span></div>
          <div class="mini-showcase">
            <div class="mini-pill"><b class="mini-alexa">alexa</b><span>{{ t('catalog.alexaAction') }}</span></div>
            <div class="mini-card"><div>{{ t('catalog.connected') }}</div><strong>{{ t('catalog.livingRoom') }}</strong><small>{{ t('catalog.deviceOverview') }}</small></div>
            <div class="mini-chip">{{ t('catalog.v5Material') }}</div>
          </div>
          <div class="visual-corner">{{ t('catalog.cornerLabel') }}</div>
        </div>
        <div class="theme-card-body">
          <div class="theme-meta"><span class="theme-category">{{ t('catalog.themeCategory') }}</span><span>v0.2.0</span></div>
          <h3>{{ t('catalog.themeTitle') }}</h3>
          <p>{{ t('catalog.themeDesc') }}</p>
          <div class="theme-tags"><span>{{ t('catalog.tagFlat') }}</span><span>{{ t('catalog.tagDiagonal') }}</span><span>{{ t('catalog.tagDark') }}</span></div>
          <RouterLink class="text-link" to="/themes/flat-glass/components">{{ t('common.explore') }} <span>↗</span></RouterLink>
        </div>
      </article>
      <article class="theme-card coming-card">
        <div class="coming-visual"><div class="coming-mark">＋</div><span>{{ t('catalog.comingSlot') }}</span></div>
        <div class="theme-card-body"><div class="theme-meta"><span class="theme-category">{{ t('catalog.nextRelease') }}</span><span>—</span></div><h3>{{ t('catalog.comingTitle') }}</h3><p>{{ t('catalog.comingDesc') }}</p><div class="theme-tags"><span>{{ t('catalog.tagPackages') }}</span><span>{{ t('catalog.tagShared') }}</span></div><span class="text-link muted-link">{{ t('catalog.plannedLater') }}</span></div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>

<style scoped>
@media (max-width: 560px) {
  .section-head { flex-direction: column; align-items: flex-start; }
  }
</style>
