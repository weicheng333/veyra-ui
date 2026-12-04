<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { MagicStick } from '@element-plus/icons-vue'
import { VButton } from '@veyra-ui/theme-soft-relief/button'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-icon.css'

const { t, locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const isDev = import.meta.env.DEV
const devDrawerOpen = ref(false)
const devDrawerLoaded = ref(false)
const DevThemeSkillDrawer = isDev
  ? defineAsyncComponent(() => import('../components/DevThemeSkillDrawer.vue'))
  : null

function openDevDrawer() {
  devDrawerLoaded.value = true
  devDrawerOpen.value = true
}
</script>

<template>
  <div class="mg-catalog-page">
    <section class="mg-cat-head">
      <div>
        <span class="eyebrow">{{ t('catalog.curatedThemes') }}</span>
        <h1>{{ t('catalog.chooseTitle') }}</h1>
        <p>{{ copy('每个主题独立发包、视觉语言自洽且内部状态隔离。', 'Independent theme packages with self-contained visual languages and isolated state.') }}</p>
      </div>
      <div class="mg-cat-actions">
        <VButton
          v-if="isDev"
          class="mg-dev-theme-btn"
          :aria-expanded="devDrawerOpen"
          @click="openDevDrawer"
        >
          <VIcon aria-hidden="true"><MagicStick /></VIcon>
          <span>{{ copy('开发主题', 'Develop Theme') }}</span>
        </VButton>
        <span class="portal-free-tag" style="margin: 0">2 CURATED THEMES</span>
      </div>
    </section>

    <component :is="DevThemeSkillDrawer" v-if="isDev && devDrawerLoaded && DevThemeSkillDrawer" v-model="devDrawerOpen" />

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

.mg-cat-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.mg-dev-theme-btn {
  min-height: 34px;
  padding: 6px 14px;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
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
