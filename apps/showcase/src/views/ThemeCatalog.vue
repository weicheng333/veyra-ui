<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)
</script>

<template>
  <div class="mg-catalog-page">
    <section class="mg-cat-head">
      <div>
        <span class="eyebrow">{{ t('catalog.curatedThemes') }}</span>
        <h1>{{ t('catalog.chooseTitle') }}</h1>
        <p>{{ copy('每个主题独立发包、视觉语言自洽且内部状态隔离。', 'Independent theme packages with self-contained visual languages and isolated state.') }}</p>
      </div>
      <span class="portal-free-tag" style="margin: 0">2 CURATED THEMES</span>
    </section>

    <section class="mg-cat-grid">
      <!-- 1. Soft Relief -->
      <RouterLink to="/themes/soft-relief/components" class="portal-card mg-theme-card">
        <div class="portal-card-info mg-theme-body">
          <h3>{{ copy('柔感浮雕', 'Soft Relief') }}</h3>
          <p>{{ copy('温润主义 · 微浮雕拟物', 'Warm Minimalism · Tactile Micro-Relief') }}</p>
        </div>
      </RouterLink>

      <!-- 2. Dark Minimal Glass -->
      <RouterLink to="/themes/flat-glass/components" class="portal-card mg-theme-card">
        <div class="portal-card-info mg-theme-body">
          <h3>{{ copy('极简深色玻璃', 'Dark Minimal Glass') }}</h3>
          <p>{{ copy('极简主义 · 平面玻璃拟态', 'Dark Minimalism · Flat Glassmorphism') }}</p>
        </div>
      </RouterLink>
    </section>
  </div>
</template>

<style scoped>
.mg-catalog-page {
  padding: 40px 0 64px;
  display: grid;
  gap: 32px;
}

.mg-cat-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line);
}

.mg-cat-head h1 {
  margin: 10px 0 10px;
  font-size: clamp(32px, 3.8vw, 46px);
  color: var(--fg);
}

.mg-cat-head p {
  margin: 0;
  max-width: 64ch;
  font-size: 15px;
  line-height: 1.7;
  color: var(--muted);
}

.mg-cat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.mg-theme-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 132px;
  padding: 24px 26px !important;
}

.mg-theme-body {
  padding: 0 !important;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mg-theme-body h3 {
  margin: 0;
  font-size: 20px;
  color: var(--fg);
}

.mg-theme-body p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--muted);
}

@media (max-width: 960px) {
  .mg-cat-grid { grid-template-columns: 1fr; }
}
</style>
