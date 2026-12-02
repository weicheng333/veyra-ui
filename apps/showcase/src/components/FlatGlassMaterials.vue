<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { TopRight } from '@element-plus/icons-vue'
import { VIcon, VSwitch } from '@veyra-ui/theme-flat-glass'
import theme from '@veyra-ui/theme-flat-glass/tokens'
import ThemeTaxonomySection from './ThemeTaxonomySection.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import AssetMetaBadges from './AssetMetaBadges.vue'
import AssetRelationshipsList from './AssetRelationshipsList.vue'
import CodeBlock from './CodeBlock.vue'
import { sampleById } from '../data/componentSamples'
import type { ThemeManifest } from '../data/themeTaxonomy'

withDefaults(defineProps<{
  manifest: ThemeManifest
  search?: string
}>(), {
  search: '',
})

const { locale } = useI18n()
const isDev = import.meta.env.DEV
const zh = computed(() => locale.value === 'zh-CN')
const copy = (cn: string, en: string) => (zh.value ? cn : en)

const light = ref(false)
const layers = [...theme.surfaceLayers, ...theme.edgeLayers]
const shapes = ['compact', 'card', 'pill']
const internalProps = [
  ['--fg-shadow-v5', '内部属性 · 物件深度', 'Property · Object depth'],
]
const interactiveStates = [
  ['--fg-hover-glow', '交互状态 · 悬停光晕', 'State · Hover glow'],
  ['--fg-focus-glow', '交互状态 · 聚焦光晕', 'State · Focus glow'],
]

const glassCode = '<div class="fg-card">Independent object</div>'
const shapeCode = shapes.map(shape => `<div class="fg-glass fg-glass--${shape}">${shape[0]?.toUpperCase() + shape.slice(1)}</div>`).join('\n')
const depthCode = `/* Internal properties of V5 Glass (not standalone materials) */
.independent-object { box-shadow: var(--fg-shadow-v5); }
.independent-object:hover { box-shadow: var(--fg-hover-glow); }
.independent-object:focus-visible { box-shadow: var(--fg-focus-glow); }`
</script>

<template>
  <ThemeTaxonomySection
    :manifest="manifest"
    category="materials"
    :search="search"
    lead-zh="VEYRUI 分类字典 视觉材质官方二级分类独立归档 2 类核心静态表面配方：平面（Quiet Solid）与玻璃（V5 Glass）。其余无物料材质子类自动省略。"
    lead-en="2 core static surface recipes organized by VEYRUI: Flat (Quiet Solid) and Glass (V5 Glass). Empty material subcategories are omitted automatically."
  >
    <template #header-extra>
      <VSwitch
        v-model="light"
        size="small"
        :aria-label="copy('切换深浅对比背景', 'Toggle preview backdrop')"
        :active-text="copy('浅色背景', 'Light backdrop')"
        :inactive-text="copy('深色背景', 'Dark backdrop')"
      />
      <RouterLink v-if="isDev" class="mat-dev-link" to="/themes/flat-glass/material">
        {{ copy('开发材质说明', 'Dev notes') }} <VIcon aria-hidden="true"><TopRight /></VIcon>
      </RouterLink>
    </template>

    <!-- 平面 / Quiet Solid Surface -->
    <template #asset-materials.flat.quiet-surface="{ asset, relations }">
      <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mat-card" :data-asset-id="asset.id">
        <template #heading>
          <div class="kit-item-head">
            <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
            <AssetMetaBadges :asset="asset" />
          </div>
        </template>
        <div class="kit-stage-backdrop" :class="{ 'kit-light-stage': light }">
          <div class="fg-surface fg-surface--compact kit-quiet-example">
            <span>B · Quiet Solid</span>
            <strong>{{ copy('安静实底平面（.fg-surface）', 'Quiet Solid Surface (.fg-surface)') }}</strong>
          </div>
        </div>
        <p class="mat-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
        <template #spec>
          <p>{{ copy('用于玻璃物件内部的嵌套内容、侧栏、折叠面板与 Element Plus 短浮层，无对角边光与重投影，避免双层完整玻璃叠加。默认按钮（.fg-button）复用同一平面语汇。', 'Used for nested content inside glass objects and short poppers without diagonal edge lighting. Flat solid buttons (.fg-button) attach here as a control variant.') }}</p>
          <AssetRelationshipsList :relations="relations" />
        </template>
        <template #code>
          <CodeBlock title="Quiet Solid (.fg-surface)" :code="sampleById('surface')?.nativeCode ?? ''" />
          <CodeBlock :title="copy('安静平面 Token', 'Quiet flat tokens')" :code="(asset.tokens ?? []).join('\n')" />
        </template>
      </MaterialShowcaseContainer>
    </template>

    <!-- 玻璃 / V5 Blur-Free Flat Glass -->
    <template #asset-materials.glass.v5-surface="{ asset, relations }">
      <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mat-card" :data-asset-id="asset.id">
        <template #heading>
          <div class="kit-item-head">
            <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
            <AssetMetaBadges :asset="asset" />
          </div>
        </template>
        <div class="kit-stage-backdrop" :class="{ 'kit-light-stage': light }">
          <div class="fg-card kit-glass-example">
            <span>A · V5 Glass</span>
            <strong>{{ copy('七层无模糊平面玻璃（独立物件）', 'Seven-layer blur-free flat glass') }}</strong>
          </div>
        </div>
        <div class="kit-depth-row">
          <div v-for="[token, cn, en] in internalProps" :key="token" class="kit-depth-chip" :style="{ boxShadow: 'var(' + token + ')' }">{{ copy(cn, en) }}</div>
          <div class="kit-depth-chip kit-rim-chip">{{ copy('内部属性 · 1.5px 内缘高光', 'Property · 1.5px inset rim') }}</div>
          <div v-for="[token, cn, en] in interactiveStates" :key="token" class="kit-depth-chip" :style="{ boxShadow: 'var(' + token + ')' }">{{ copy(cn, en) }}</div>
        </div>
        <p class="mat-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
        <template #spec>
          <p>{{ copy('仅用于独立 Card、Panel 与主要浮层（Dialog / Drawer）。左上与右下亮、右上与左下暗，严禁 backdrop-filter。1.5px 内缘高光与 --fg-shadow-v5 为本材质内部属性（PROPERTY），悬停/聚焦光晕为组件交互状态（STATE），均不另建独立材质。', 'Reserved for standalone objects and major overlays. Bright TL/BR, dark TR/BL, backdrop-filter disabled. Inner rim and --fg-shadow-v5 are internal PROPERTY layers; hover/focus glows attach as STATE.') }}</p>
          <ol class="kit-layer-list">
            <li v-for="layer in layers" :key="layer.name">
              <code>{{ layer.name }}</code>
              <span>{{ layer.geometry.at ?? layer.geometry.angle }}<template v-if="layer.name === 'edge-fallback-base'"> · --fg-border-start → --fg-border-end</template></span>
            </li>
          </ol>
          <AssetRelationshipsList :relations="relations" />
        </template>
        <template #code>
          <CodeBlock title="Native CSS" :code="glassCode" />
          <CodeBlock title="V5 Glass · Properties, States & Radius" :code="depthCode + '\n\n' + shapeCode" />
          <CodeBlock title="V5 Glass · Tokens" :code="(asset.tokens ?? []).join('\n')" />
        </template>
      </MaterialShowcaseContainer>
    </template>
  </ThemeTaxonomySection>
</template>

<style scoped>
.mat-card { padding: var(--fg-space-5) 0; border-block-start: 1px solid var(--fg-divider); }
.mat-desc { margin: var(--fg-space-3) 0 0; color: var(--fg-text-secondary); }
.mat-dev-link { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: var(--fg-accent-light-5); text-decoration: underline; text-underline-offset: 0.2em; }
.kit-item-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-2); margin-bottom: var(--fg-space-3); }
.kit-item-head h4 { margin: 0; font-size: 16px; }
.kit-stage-backdrop { background: #202024; padding: var(--fg-space-4); border-radius: var(--fg-radius-standard); max-width: 480px; }
.kit-light-stage { background: #ececf0; }
.kit-glass-example, .kit-quiet-example, .kit-inset-example { display: flex; flex-direction: column; justify-content: center; align-items: start; gap: var(--fg-space-2); min-width: 0; min-height: 120px; }
.kit-glass-example, .kit-quiet-example { padding: var(--fg-space-4); }
.kit-quiet-example, .kit-inset-example { background: var(--fg-surface-deep); color: var(--fg-text-primary); }
.kit-inset-example { padding: var(--fg-space-3); border: 1px solid var(--fg-divider); border-radius: var(--fg-radius-standard); }
.kit-inset-example input { width: 100%; min-width: 0; }
.kit-depth-row { display: flex; flex-wrap: wrap; gap: var(--fg-space-3); margin-top: var(--fg-space-4); }
.kit-depth-chip { position: relative; padding: var(--fg-space-2) var(--fg-space-3); border-radius: var(--fg-radius-compact); background: var(--fg-surface-base); font-size: 13px; }
.kit-rim-chip::before { content: ""; position: absolute; inset: 1.5px; border: 1px solid var(--fg-edge-inner); border-radius: inherit; pointer-events: none; }
.kit-material-shapes { display: flex; flex-wrap: wrap; gap: var(--fg-space-4); margin-bottom: var(--fg-space-3); }
.kit-material-shapes > div { display: grid; place-items: center; min-width: 88px; min-height: 54px; }
.kit-glass-fallback { --fg-glass-background: initial; display: grid; gap: 4px; max-width: 340px; padding: var(--uds-space-4); border: 1px solid var(--fg-border-strong); border-radius: var(--fg-radius-card); background: var(--fg-glass-background, linear-gradient(135deg, var(--fg-surface-base), var(--fg-surface-lower-right))); }
.kit-glass-fallback span { color: var(--fg-text-secondary); font-size: 12px; }
.mat-usage-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--fg-space-3); }
.mat-usage-note { margin: 0 0 var(--fg-space-3); color: var(--fg-text-secondary); font-size: 13px; line-height: 1.6; }
.kit-layer-list { display: grid; gap: var(--fg-space-2); }
.kit-layer-list span { margin-inline-start: var(--fg-space-2); color: var(--fg-text-secondary); }
</style>
