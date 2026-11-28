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
      <article class="theme-card liquid-theme">
        <div class="theme-card-visual liquid-visual">
          <div class="visual-label">{{ locale === 'zh-CN' ? '参考主题 02' : 'Theme 02' }} <span>{{ t('common.available') }}</span></div>
          <div class="mini-showcase">
            <div class="mini-card"><div>{{ locale === 'zh-CN' ? '共享能力验证' : 'Shared capabilities' }}</div><strong>Liquid Glass</strong><small>{{ locale === 'zh-CN' ? '弹性磁吸 · 青白流光' : 'Elastic magnetic · Cyan pointer glow' }}</small></div>
          </div>
          <div class="visual-corner">16px Blur · Screen Glow</div>
        </div>
        <div class="theme-card-body">
          <div class="theme-meta"><span class="theme-category">{{ locale === 'zh-CN' ? '液态玻璃参考主题' : 'Liquid Glass Reference' }}</span><span>v0.1.0</span></div>
          <h3>{{ locale === 'zh-CN' ? '液态玻璃' : 'Liquid Glass' }}</h3>
          <p>{{ locale === 'zh-CN' ? '基于同一套共享磁吸与指针流光底层引擎，通过独立参数与按需构建呈现柔和弹性的液态玻璃语言。' : 'Shares the same magnetic and pointer-glow engines with independent elastic presets and tree-shaken npm delivery.' }}</p>
          <div class="theme-tags"><span>{{ locale === 'zh-CN' ? '弹性磁吸 14px' : 'Magnetic 14px' }}</span><span>{{ locale === 'zh-CN' ? '指针流光 260px' : 'Pointer Glow 260px' }}</span><span>{{ locale === 'zh-CN' ? '按需内联打包' : 'Tree-shaken bundle' }}</span></div>
          <RouterLink class="text-link" to="/themes/liquid-glass/components">{{ t('common.explore') }} <span>↗</span></RouterLink>
        </div>
      </article>
    </section>

  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()
</script>

<style scoped>
@media (max-width: 560px) {
  .section-head { flex-direction: column; align-items: flex-start; }
  }
</style>
