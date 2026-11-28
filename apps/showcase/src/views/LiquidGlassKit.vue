<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import '../../../../packages/theme-liquid-glass/css/index.css'
import '../../../../packages/theme-liquid-glass/dist/capabilities.css'
import {
  THEME_CAPABILITY_PRESETS,
  RESOLVED_CAPABILITY_IDS,
  attachThemeMagnetic,
  attachThemePointerGlow,
} from '../../../../packages/theme-liquid-glass/dist/capabilities.mjs'
import liquidManifestJson from '../../../../packages/theme-liquid-glass/theme-manifest.json'
import liquidCapManifest from '../../../../packages/theme-liquid-glass/dist/capabilities-manifest.json'
import MaterialShowcaseContainer from '../components/MaterialShowcaseContainer.vue'
import ThemeInteractionMotionSection from '../components/capabilities/ThemeInteractionMotionSection.vue'
import {
  activeSectionsForManifest,
  resolveSectionForManifest,
  type ThemeManifest,
} from '../data/themeTaxonomy'

const { locale } = useI18n()
const route = useRoute()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const manifest = liquidManifestJson as ThemeManifest
const sections = activeSectionsForManifest(manifest).map(entry => ({
  id: entry.id,
  zh: entry.zh,
  en: entry.en,
}))
const section = computed(() =>
  resolveSectionForManifest(manifest, route.query.section, route.hash),
)

const compBtn = ref<HTMLElement>()
const compCard = ref<HTMLElement>()
let cleanups: Array<() => void> = []

function bindComponentDemos() {
  for (const fn of cleanups) fn()
  cleanups = []
  if (compBtn.value) cleanups.push(attachThemeMagnetic(compBtn.value))
  if (compCard.value) cleanups.push(attachThemePointerGlow(compCard.value))
}

onMounted(bindComponentDemos)
watch(section, async () => {
  await nextTick()
  bindComponentDemos()
})
onBeforeUnmount(() => {
  for (const fn of cleanups) fn()
})
</script>

<template>
  <div class="lg-canvas lg-page">
    <div class="page-wrap">
      <div class="breadcrumb">
        <RouterLink to="/themes">{{ copy('主题目录', 'Themes') }}</RouterLink>
        <span>/</span>
        {{ copy('液态玻璃 UI Kit', 'Liquid Glass UI Kit') }}
      </div>

      <header class="lg-hero">
        <div>
          <h1 class="title-nowrap">{{ copy('液态玻璃', 'Liquid Glass') }} <em>UI Kit</em></h1>
          <p class="lg-lead">{{ copy('第二参考主题 · 动态按清单渲染四类已存在物料 · 与 Flat Glass 共享底层动效算法且参数与构建产物完全隔离', 'Reference theme demonstrating manifest-driven sections, independent presets over shared capabilities, and tree-shaken npm delivery.') }}</p>
          <div class="lg-hero-actions">
            <RouterLink class="lg-link" to="/themes/flat-glass/components?section=interaction-motion">{{ copy('对比 Dark Minimal Glass 预设', 'Compare with Dark Minimal Glass') }}</RouterLink>
            <RouterLink class="lg-link" to="/interaction-motion">{{ copy('在共享实验台调试参数', 'Tune in Shared Workbench') }}</RouterLink>
          </div>
        </div>
        <div class="lg-card lg-hero-card">
          <span class="lg-badge">{{ copy('按需打包', 'Bundled capabilities') }}</span>
          <strong>{{ RESOLVED_CAPABILITY_IDS.length }} {{ copy('项能力已内联', 'capabilities inlined') }}</strong>
          <small>{{ copy(`已剔除未使用的 ${liquidCapManifest.excludedCapabilities.map(id => id.split('.').pop()).join(' / ')}`, `Tree-shook unused ${liquidCapManifest.excludedCapabilities.map(id => id.split('.').pop()).join(' / ')}`) }}</small>
        </div>
      </header>

      <nav class="lg-nav" :aria-label="copy('液态玻璃分类导航', 'Liquid Glass sections')">
        <RouterLink
          v-for="entry in sections"
          :key="entry.id"
          :to="{ name: 'liquid-glass-components', query: { section: entry.id } }"
          :aria-current="section === entry.id ? 'page' : undefined"
        >{{ copy(entry.zh, entry.en) }}</RouterLink>
      </nav>

      <section v-if="section === 'foundations'" class="lg-section">
        <h2>{{ copy('基础规范', 'Foundations') }}</h2>
        <p>{{ copy('沿用 @veyra-ui/core 间距、圆角、字阶与动效基准，并定义深海冷色画布与液态高光色板。', 'Inherits @veyra-ui/core scales with oceanic canvas and specular cyan tokens.') }}</p>
        <div class="lg-swatch-row">
          <div class="lg-swatch" style="background: #0b1322"><strong>--lg-canvas</strong><span>#0b1322</span></div>
          <div class="lg-swatch" style="background: #142038"><strong>--lg-surface-solid</strong><span>#142038</span></div>
          <div class="lg-swatch" style="background: #5cd4ff; color: #061322"><strong>--lg-accent-primary</strong><span>#5cd4ff</span></div>
        </div>
      </section>

      <section v-else-if="section === 'materials'" class="lg-section">
        <h2>{{ copy('视觉材质', 'Visual Materials') }}</h2>
        <MaterialShowcaseContainer id="component-liquid-surface">
          <template #heading><h3>{{ copy('液态折射玻璃与磨砂实底', 'Liquid Glass & Frost Solid') }}</h3></template>
          <div class="lg-material-grid">
            <div class="lg-card">
              <strong>Liquid Glass (.lg-glass)</strong>
              <p>{{ copy('16px 背景模糊、160% 饱和度与青白顶缘高光（二级分类：玻璃）。', '16px backdrop blur, saturate(160%), crisp top specular rim (Subcategory: Glass).') }}</p>
            </div>
            <div id="component-liquid-solid" class="lg-solid lg-solid-box">
              <strong>Frost Solid (.lg-solid)</strong>
              <p>{{ copy('高可读性嵌套内容容器，用于表格与密集表单（二级分类：平面）。', 'High-contrast nested solid surface for forms and tables (Subcategory: Flat).') }}</p>
            </div>
          </div>
          <template #spec>
            <p>{{ copy('与 Flat Glass V5（无模糊、七层背景、暖灰烟熏）完全独立。', 'Visually independent from Flat Glass V5 (blur-free seven-layer smoked glass).') }}</p>
          </template>
        </MaterialShowcaseContainer>
      </section>

      <ThemeInteractionMotionSection
        v-else-if="section === 'interaction-motion'"
        theme-id="liquid-glass"
        surface-variant="liquid-glass"
        :direct-capability-ids="liquidCapManifest.directCapabilities"
        :excluded-capability-ids="liquidCapManifest.excludedCapabilities"
        :presets="THEME_CAPABILITY_PRESETS"
        package-name="@veyra-ui/theme-liquid-glass"
        :manifest-assets="manifest.assets"
        lead-zh="按 Liquid Glass 主题实际引用关系与官方二级分类自动展示磁吸动效（14px 弹性）与指针流光（260px 青光 screen）；未引用的扫描光、激光高光与简谐弹簧已自动隐藏并在构建期剔除。"
        lead-en="Auto-displays Liquid Glass’s referenced Magnetic Pull (14px elastic) and Pointer Glow (260px cyan screen). Unreferenced Scan Light, Laser Glow and Harmonic Spring are omitted and tree-shaken."
      />

      <section v-else class="lg-section">
        <h2>{{ copy('组件', 'Components') }}</h2>
        <div class="lg-material-grid">
          <MaterialShowcaseContainer id="component-lg-button">
            <template #heading><h3>{{ copy('液态玻璃磁吸按钮', 'Liquid Glass Magnetic Button') }}</h3></template>
            <button ref="compBtn" type="button" class="lg-button">{{ copy('体验液态按钮', 'Try Liquid Button') }}</button>
            <template #spec><p>{{ copy('基础（Basic）组件变体 · 引用 interaction-motion.physics.magnetic（Liquid Glass 预设）。', 'Basic component variant referencing interaction-motion.physics.magnetic with Liquid Glass preset.') }}</p></template>
          </MaterialShowcaseContainer>
          <MaterialShowcaseContainer id="component-lg-card">
            <template #heading><h3>{{ copy('液态玻璃流光卡片', 'Liquid Glass Specular Card') }}</h3></template>
            <div ref="compCard" class="lg-card">
              <strong>{{ copy('流光内容卡', 'Specular Content Card') }}</strong>
              <p>{{ copy('数据展示（Data Display）组件变体 · 引用 interaction-motion.lighting.pointer-glow（260px screen）。', 'Data Display component variant referencing interaction-motion.lighting.pointer-glow (260px screen).') }}</p>
            </div>
            <template #spec><p>{{ copy('Card 变体 · 自动携带传递依赖 pointer-track。', 'Card variant automatically bundling transitive pointer-track dependency.') }}</p></template>
          </MaterialShowcaseContainer>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.lg-page { min-height: calc(100vh - 64px); padding-bottom: 64px; }
.lg-hero { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 24px; align-items: stretch; margin: 20px 0 28px; }
.lg-hero h1 { margin: 0 0 8px; }
.lg-lead { margin: 0 0 14px; color: var(--lg-text-secondary); }
.lg-hero-actions { display: flex; flex-wrap: wrap; gap: 16px; }
.lg-hero-card { display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; }
.lg-badge { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--lg-accent-primary); }
.lg-link { color: var(--lg-accent-primary); text-decoration: underline; text-underline-offset: 0.2em; font-size: 14px; }
.lg-nav { display: flex; flex-wrap: wrap; gap: 12px; padding: 10px 0; border-block: 1px solid var(--lg-border-subtle); margin-bottom: 24px; }
.lg-nav a { padding: 6px 10px; color: var(--lg-text-secondary); border-bottom: 2px solid transparent; }
.lg-nav a[aria-current="page"] { color: var(--lg-text-primary); border-color: var(--lg-accent-primary); }
.lg-section h2 { margin: 0 0 12px; }
.lg-section p { color: var(--lg-text-secondary); }
.lg-swatch-row, .lg-material-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 16px; }
.lg-swatch { padding: 20px; border-radius: 16px; border: 1px solid var(--lg-border-subtle); display: grid; gap: 6px; }
.lg-solid-box { padding: 24px; }
@media (max-width: 720px) { .lg-hero { grid-template-columns: 1fr; } }
</style>
