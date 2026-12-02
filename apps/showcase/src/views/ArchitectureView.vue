<template>
  <div class="page-wrap docs-page architecture-page">
    <div class="breadcrumb">{{ t('arch.breadcrumbProject') }} <span>/</span> {{ t('arch.breadcrumb') }}</div>

    <div class="docs-hero">
      <div class="eyebrow"><span class="eyebrow-line"></span> {{ t('arch.eyebrow') }}</div>
      <h1>{{ t('arch.titleA') }} <em>{{ t('arch.titleB') }}</em></h1>
      <p class="lead">{{ t('arch.lead') }}</p>
    </div>

    <section class="docs-section">
      <div class="eyebrow">{{ t('arch.treeEyebrow') }}</div>
      <h2>{{ t('arch.treeTitle') }}</h2>

      <p>{{ t('arch.dependencyLead') }}</p>
      <ul class="arch-tree">
        <li>
          <span class="arch-node"><strong>Veyra UI</strong><span class="arch-code">pnpm workspace</span></span>
          <ul>
            <li>
              <span class="arch-node"><code>apps/showcase</code><span class="arch-code">{{ t('arch.showcaseRole') }}</span></span>
            </li>
            <li>
              <span class="arch-node"><code>packages/core</code><span class="arch-code">{{ t('arch.coreRole') }}</span></span>
            </li>
            <li>
              <span class="arch-node"><code>packages/effects</code><span class="arch-code">{{ t('arch.effectsRole') }}</span></span>
            </li>
            <li>
              <span class="arch-node"><code>packages/theme-flat-glass</code><span class="arch-code">{{ t('arch.themeName') }}</span></span>
              <ul>
                <li><span class="arch-node"><code>tokens/</code><span class="arch-code">{{ t('arch.tokenRole') }}</span></span></li>
                <li>
                  <span class="arch-node"><code>css/</code><span class="arch-code">{{ t('arch.cssRole') }}</span></span>
                  <ul>
                    <li><span class="arch-node"><code>data-theme</code><span class="arch-code">{{ palettes }}</span></span></li>
                  </ul>
                </li>
                <li><span class="arch-node"><code>adapters/element-plus/</code><span class="arch-code">{{ t('arch.adapterRole') }}</span></span></li>
                <li><span class="arch-node"><code>components/</code><span class="arch-code">{{ t('arch.specRole') }}</span></span></li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>
    </section>

    <section class="docs-section">
      <h2>{{ t('arch.showcaseTitle') }}</h2>
      <p>{{ t('arch.showcaseLead') }}</p>
      <ul class="arch-rules">
        <li v-for="section in showcaseSections" :key="section">
          <RouterLink class="text-link" :to="{ name: 'theme-components', query: { section } }">{{ t('arch.' + section + 'Title') }}</RouterLink>
          <p>{{ t('arch.' + section + 'Body') }}</p>
        </li>
      </ul>
    </section>

    <section class="docs-section">
      <div class="eyebrow">{{ t('arch.colorEyebrow') }}</div>
      <h2 class="title-nowrap">{{ t('arch.colorTitle') }}</h2>
      <p>{{ t('arch.colorLead') }}</p>

      <div class="arch-layers">
        <div class="arch-layer">
          <span class="arch-tag">L1 · TOKENS</span>
          <strong>{{ t('arch.layer1Title') }}</strong>
          <p>{{ t('arch.layer1Body') }}</p>
          <code>--uds-*</code>
        </div>
        <div class="arch-layer">
          <span class="arch-tag">L2 · PALETTE</span>
          <strong>{{ t('arch.layer2Title') }}</strong>
          <p>{{ t('arch.layer2Body') }}</p>
          <code>--fg-surface-base / --fg-edge-* / --fg-text-*</code>
        </div>
        <div class="arch-layer">
          <span class="arch-tag">L3 · RECIPE</span>
          <strong>{{ t('arch.layer3Title') }}</strong>
          <p>{{ t('arch.layer3Body') }}</p>
          <code>.fg-card / .fg-button / .fg-surface</code>
        </div>
        <div class="arch-layer">
          <span class="arch-tag">L4 · ADAPTER</span>
          <strong>{{ t('arch.layer4Title') }}</strong>
          <p>{{ t('arch.layer4Body') }}</p>
          <code>--el-* → --fg-*</code>
        </div>
      </div>

      <h3 class="arch-subtitle">{{ t('arch.switchTitle') }}</h3>
      <p>{{ t('arch.switchBody') }}</p>
      <CodeBlock :title="t('arch.switchNative')" :code="nativeSwitchCode" />
      <CodeBlock :title="t('arch.switchElementPlus')" :code="epSwitchCode" />
      <p class="arch-warn">{{ t('arch.switchWarn') }}</p>
    </section>
    <section class="docs-section">
      <div class="eyebrow">{{ t('arch.ruleEyebrow') }}</div>
      <h2 class="title-nowrap">{{ t('arch.ruleTitle') }}</h2>
      <ul class="arch-rules">
        <li><strong>{{ t('arch.rule1Title') }}</strong><p>{{ t('arch.rule1Body') }}</p></li>
        <li><strong>{{ t('arch.rule2Title') }}</strong><p>{{ t('arch.rule2Body') }}</p></li>
        <li><strong>{{ t('arch.rule3Title') }}</strong><p>{{ t('arch.rule3Body') }}</p></li>
      </ul>
    </section>
    <section class="docs-section">
      <h2>{{ t('arch.validationTitle') }}</h2>
      <p>{{ t('arch.validationBody') }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { THEME_PALETTES } from '../composables/useThemeCanvas'
import { useI18n } from 'vue-i18n'
import CodeBlock from '../components/CodeBlock.vue'

const { t } = useI18n()
const palettes = THEME_PALETTES.join(' / ')
const showcaseSections = ['foundations', 'materials', 'components', 'examples'] as const

const nativeSwitchCode = `<!-- 1. 全页初始化：只在 <html> 根节点设置一次 -->
<html data-veyra-theme="flat-glass" data-theme="smoked">

<!-- 2. 局部多主题并存预览载体（仅当同页需要对照不同配色时使用） -->
<div class="veyra-flat-glass fg-card" data-theme="rose">…</div>

<section class="veyra-flat-glass" data-theme="rose">
  <div class="fg-card">…</div>
  <button class="fg-button">…</button>
  <div class="veyra-flat-glass fg-card" data-theme="smoked">…</div>
</section>`

const epSwitchCode = `<!-- 全页初始化在 <html> 上后，直接使用 V* 组件即可（teleported 浮层自动继承当前主题） -->
<v-input v-model="name" />
<v-select v-model="device">
  <v-option label="Desk lamp" value="lamp" />
</v-select>
<v-button type="primary">Save</v-button>

<!-- 若仅为局部预览容器切换配色，则将局部弹层挂到当前容器或显式传入 popper-class -->
<section class="veyra-flat-glass" data-theme="rose">
  <v-select v-model="device" :teleported="false">
    <v-option label="Desk lamp" value="lamp" />
  </v-select>
</section>`
</script>

<style scoped>
.architecture-page {
  color: var(--fg, var(--site-fg));
}
.architecture-page :deep(.breadcrumb),
.architecture-page :deep(.lead),
.architecture-page :deep(.docs-section > p),
.architecture-page :deep(.arch-code),
.architecture-page :deep(.arch-layer p),
.architecture-page :deep(.arch-rules p) {
  color: var(--muted, var(--site-muted));
}
.architecture-page :deep(.docs-section) {
  border-top-color: var(--line, var(--site-border));
}
.architecture-page :deep(.arch-layer),
.architecture-page :deep(.arch-rules li) {
  background: var(--lk-soft, var(--site-surface));
  border: 1px solid var(--line, var(--site-border));
  border-radius: 16px;
  padding: 16px 18px;
}
.architecture-page :deep(.eyebrow),
.architecture-page :deep(.arch-tag),
.architecture-page :deep(.text-link),
.architecture-page :deep(h1 em) {
  color: var(--accent, var(--site-accent));
}
.arch-tree .arch-node { flex-wrap: wrap; min-width: 0; max-width: 100%; overflow-wrap: anywhere; }
@media (max-width: 560px) {
  .arch-tree ul { padding-left: 10px; }
}
</style>
