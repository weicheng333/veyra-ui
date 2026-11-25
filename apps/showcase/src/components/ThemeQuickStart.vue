<template>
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
        @click="quickMode = value"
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
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import CodeBlock from './CodeBlock.vue'

const { t } = useI18n()
type QuickMode = 'native' | 'element-plus'
const QUICK_MODES: QuickMode[] = ['native', 'element-plus']
const MODE_KEYS: Record<QuickMode, string> = {
  native: 'code.native',
  'element-plus': 'code.elementPlus',
}
const quickMode = ref<QuickMode>('native')
const modeLabel = computed(() => t(MODE_KEYS[quickMode.value]))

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
    install: `// element-plus adapter — gallery verified on 2.14.7, supported range >=2.8.0 <3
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
}
const quickInstallCode = computed(() => QUICK_START[quickMode.value].install)
const quickImportCode = computed(() => QUICK_START[quickMode.value].imports)
const quickUseCode = computed(() => QUICK_START[quickMode.value].use)

// Color palettes are a separate, independent axis: the same three peer
// palettes work with every usage mode, so this block never switches.
const quickPaletteCode = `// three peer color palettes: smoked (V5 default) / rose / polar-lavender
// import after the theme CSS and any adapter; the same three work in every usage mode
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
