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
      <h2 class="title-nowrap">{{ t('arch.treeTitle') }}</h2>

      <ul class="arch-tree">
        <li>
          <span class="arch-node"><span class="arch-tag">ROOT</span><strong>Veyra UI</strong></span>
          <ul>
            <li>
              <span class="arch-node"><span class="arch-tag">{{ t('arch.themeTag') }}</span><strong>{{ t('arch.themeName') }}</strong><span class="arch-code">theme-flat-glass</span></span>
              <ul>
                <li>
                  <span class="arch-node"><span class="arch-tag">{{ t('arch.subTag') }}</span><strong>{{ t('arch.subName') }}</strong><span class="arch-code">data-palette</span></span>
                  <ul>
                    <li>
                      <span class="arch-node"><span class="arch-tag">{{ t('arch.contentTag') }}</span><strong>{{ t('arch.contentSurface') }}</strong><span class="arch-code">.fg-surface</span></span>
                    </li>
                    <li>
                      <span class="arch-node"><span class="arch-tag">{{ t('arch.contentTag') }}</span><strong>{{ t('arch.contentComponents') }}</strong><span class="arch-code">.fg-card / .fg-button / .fg-panel</span></span>
                    </li>
                    <li>
                      <span class="arch-node"><span class="arch-tag">{{ t('arch.contentTag') }}</span><strong>{{ t('arch.contentEffects') }}</strong><span class="arch-code">.fg-laser / .fg-scan</span></span>
                    </li>
                    <li>
                      <span class="arch-node"><span class="arch-tag">{{ t('arch.pluginTag') }}</span><strong>{{ t('arch.pluginName') }}</strong><span class="arch-code">--el-* → --fg-*</span></span>
                    </li>
                  </ul>
                </li>
                <li>
                  <span class="arch-node"><span class="arch-tag">{{ t('arch.subTag') }}</span><strong>{{ t('arch.subPlanned') }}</strong><span class="arch-code">Ruby / Amber …</span></span>
                </li>
              </ul>
            </li>
            <li>
              <span class="arch-node"><span class="arch-tag">{{ t('arch.themeTag') }}</span><strong>{{ t('arch.themePlanned') }}</strong><span class="arch-code">…</span></span>
            </li>
          </ul>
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
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import CodeBlock from '../components/CodeBlock.vue'

const { t } = useI18n()

const nativeSwitchCode = `<!-- one component — attribute on the tag itself -->
<div class="fg-card" data-palette="rose">…</div>

<!-- a group — one attribute on a container -->
<section data-palette="rose">
  <div class="fg-card">…</div>
  <button class="fg-button">…</button>
</section>

<!-- back to the default palette inside a rose scope -->
<section data-palette="rose">
  <div class="fg-card" data-palette="smoked">…</div>
</section>

<!-- all three color palettes are peers and use the same scope -->
<section data-palette="smoked"><div class="fg-card">…</div></section>
<section data-palette="rose"><div class="fg-card">…</div></section>
<section data-palette="polar-lavender"><div class="fg-card">…</div></section>`

const epSwitchCode = `<!-- Element Plus: the palette goes on a container, not the tag -->
<!-- any of the three peer color palettes works here -->
<section data-palette="rose">
  <el-input v-model="name" />
  <el-select v-model="device" />
  <el-button type="primary">Save</el-button>
</section>

// adapter wiring (already shipped in the theme package)
// :root:root, [data-palette] { --el-bg-color: var(--fg-surface-deep); … }
// .el-input__wrapper { background: var(--el-bg-color); }   ← Element Plus's own CSS`

</script>
