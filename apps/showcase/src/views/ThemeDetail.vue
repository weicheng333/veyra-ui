<template>
  <div class="page-wrap theme-detail-page">
    <div class="breadcrumb"><RouterLink to="/themes">{{ t('detail.breadcrumbThemes') }}</RouterLink> <span>/</span> {{ t('detail.breadcrumbName') }}</div>
    <section class="detail-hero">
      <div><div class="eyebrow"><span class="eyebrow-line"></span> {{ t('detail.eyebrow') }}</div><h1>{{ t('detail.titleA') }} <em>{{ t('detail.titleB') }}</em></h1><p class="lead">{{ t('detail.lead') }}</p><div class="detail-actions"><RouterLink class="primary-link" to="/themes/flat-glass/components">{{ t('detail.exploreComponents') }} <span>↗</span></RouterLink><RouterLink class="secondary-link" to="/themes/flat-glass/scenes">{{ t('scene.entry') }} ↗</RouterLink><RouterLink v-if="isDev" class="secondary-link" to="/themes/flat-glass/material">{{ t('material.breadcrumb') }} ↗</RouterLink><RouterLink class="secondary-link" to="/guides/component-adapters">{{ t('detail.integrationGuide') }} ↗</RouterLink></div></div>
      <div class="detail-apps">
        <div class="eyebrow"><span class="eyebrow-line"></span> {{ t('detail.appFitEyebrow') }}</div>
        <div class="app-fit-card"><span class="app-fit-icon">⌂</span><strong>{{ t('detail.appFit1Title') }}</strong><p>{{ t('detail.appFit1Body') }}</p></div>
        <div class="app-fit-card"><span class="app-fit-icon">◈</span><strong>{{ t('detail.appFit2Title') }}</strong><p>{{ t('detail.appFit2Body') }}</p></div>
        <div class="app-fit-card"><span class="app-fit-icon">◎</span><strong>{{ t('detail.appFit3Title') }}</strong><p>{{ t('detail.appFit3Body') }}</p></div>
      </div>
    </section>

    <!-- Quick start lives below the hero on the theme detail page. Its own
         three tabs choose the integration mode; color palettes stay a separate,
         mode-independent axis documented in one shared block. -->
    <section class="quick-start-section">
      <div class="section-head">
        <div>
          <div class="eyebrow">{{ t('quick.eyebrow') }}</div>
          <h2 class="title-nowrap">{{ t('quick.title') }}</h2>
          <p>{{ t('quick.lead') }}</p>
        </div>
        <span class="quick-mode-tag">{{ t('quick.modeTag') }} · {{ modeLabel }}</span>
      </div>

      <div class="fg-segmented quick-tabs" role="tablist" :aria-label="t('samples.usageMode')">
        <button
          v-for="value in QUICK_MODES"
          :key="value"
          type="button"
          role="tab"
          class="fg-segmented-item"
          :aria-selected="quickMode === value"
          @click="setQuickMode(value)"
        >{{ t(MODE_KEYS[value]) }}</button>
      </div>

      <div class="quick-code-grid">
        <CodeBlock :title="t('quick.install')" :code="quickInstallCode" />
        <CodeBlock :title="t('quick.importOrder')" :code="quickImportCode" />
      </div>
      <CodeBlock :title="t('quick.use')" :code="quickUseCode" />
      <p class="quick-note">{{ t('quick.paletteNote') }}</p>
      <CodeBlock :title="t('quick.palette')" :code="quickPaletteCode" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import CodeBlock from '../components/CodeBlock.vue'
import { useThemeCanvas } from '../composables/useThemeCanvas'

const { t } = useI18n()
const isDev = import.meta.env.DEV

// A theme owns its whole page: while this route is mounted the backdrop and
// code slabs are painted from the theme package, not from the site stylesheet.
useThemeCanvas()

// The quick-start tabs mirror the three usage modes of the component gallery,
// but the two selections are INDEPENDENT page-local state: picking Arco here
// must not make the gallery open in Arco. The hero link therefore stays
// mode-neutral; only the gallery's own `?mode=` query selects its tab.
type QuickMode = 'native' | 'element-plus' | 'arco-vue'
const QUICK_MODES: QuickMode[] = ['native', 'element-plus', 'arco-vue']
const MODE_KEYS: Record<QuickMode, string> = {
  native: 'code.native',
  'element-plus': 'code.elementPlus',
  'arco-vue': 'code.arcoVue',
}
const isQuickMode = (value: string | null): value is QuickMode =>
  value !== null && QUICK_MODES.includes(value as QuickMode)

const quickMode = ref<QuickMode>('native')
try {
  const fromUrl = new URLSearchParams(window.location.search).get('mode')
  if (isQuickMode(fromUrl)) quickMode.value = fromUrl
} catch {
  /* ignore */
}
const modeLabel = computed(() => t(MODE_KEYS[quickMode.value]))

function setQuickMode(next: QuickMode): void {
  quickMode.value = next
  // Mirror the selection into THIS page's URL only (deep link to a quick-start
  // tab). It is deliberately never propagated to the component gallery.
  try {
    const url = new URL(window.location.href)
    if (next === 'native') url.searchParams.delete('mode')
    else url.searchParams.set('mode', next)
    window.history.replaceState(null, '', url)
  } catch {
    /* ignore */
  }
}

// Each integration mode documents its own dependencies and import order.
// Native CSS only needs the theme package; every adapter additionally needs
// its component library imported first and the adapter imported last.
const QUICK_START: Record<QuickMode, { install: string; imports: string; use: string }> = {
  native: {
    install: `pnpm add @veyra-ui/theme-flat-glass`,
    imports: `// main.ts — framework-agnostic, works in any stack
import '@veyra-ui/theme-flat-glass/css'

// no adapter needed: .fg-* classes work in any framework
// optional color palettes are imported in the shared block below`,
    use: `<button class="fg-button">Connect</button>
<article class="fg-card">…</article>
<div class="fg-surface fg-surface--spec">…</div>`,
  },
  'element-plus': {
    // State the adapted version right in the third-party component's own
    // quick-start block: verified version + declared supported range.
    install: `// element-plus adapter — verified on 2.9.x, supported range >=2.8.0 <3
pnpm add element-plus @veyra-ui/theme-flat-glass`,
    imports: `// main.ts — order matters: library CSS → theme CSS → adapter
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import App from './App.vue'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'

createApp(App).use(ElementPlus).mount('#app')`,
    use: `<el-button type="primary">Save</el-button>
<el-input v-model="name" />
<el-table :data="rows" />`,
  },
  'arco-vue': {
    // Same rule: the adapted version is stated in the Arco quick-start block.
    install: `// @arco-design/web-vue adapter — verified on 2.59.0, supported range >=2.50.0 <3
pnpm add @arco-design/web-vue @veyra-ui/theme-flat-glass`,
    imports: `// main.ts — order matters: Arco CSS → theme CSS → adapter
import { createApp } from 'vue'
import ArcoVue from '@arco-design/web-vue'
import App from './App.vue'
import '@arco-design/web-vue/dist/arco.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/arco-design'

createApp(App).use(ArcoVue).mount('#app')`,
    use: `<a-button type="primary">Save</a-button>
<a-divider>Flat Glass</a-divider>
<a-table :columns="columns" :data="rows" />`,
  },
}
const quickInstallCode = computed(() => QUICK_START[quickMode.value].install)
const quickImportCode = computed(() => QUICK_START[quickMode.value].imports)
const quickUseCode = computed(() => QUICK_START[quickMode.value].use)

// Color palettes are a separate, independent axis: the same three peer
// palettes work with every usage mode, so this block never switches.
const quickPaletteCode = `// three peer color palettes: smoked (V5 default) / rose / polar-lavender
// import after the theme CSS; the same three work in every usage mode
import '@veyra-ui/theme-flat-glass/css/palettes/rose.css'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'

// whole page
<html data-palette="polar-lavender">

// or scope one to a section (palettes can coexist)
<section data-palette="rose">
  <div class="fg-card">rose</div>
  <div class="fg-card" data-palette="smoked">smoked</div>
</section>`
</script>
