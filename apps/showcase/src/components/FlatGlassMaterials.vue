<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { TopRight } from '@element-plus/icons-vue'
import theme from '../../../../packages/theme-flat-glass/tokens/theme.tokens.json'
import CodeBlock from './CodeBlock.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import ShowcaseReferences from './ShowcaseReferences.vue'
import ownership from '../data/flatGlassOwnership.json'
import { sampleById } from '../data/componentSamples'

const { locale } = useI18n()
const isDev = import.meta.env.DEV
const zh = computed(() => locale.value === 'zh-CN')
const copy = (cn: string, en: string) => zh.value ? cn : en
const light = ref(false)
const layers = [...theme.surfaceLayers, ...theme.edgeLayers]
const shapes = ['compact', 'card', 'pill']
const depthSamples = [
  ['--fg-shadow-v5', '物件深度', 'Object depth'],
  ['--fg-overlay-shadow', '主要浮层', 'Major overlay'],
  ['--fg-hover-glow', '悬停光晕', 'Hover glow'],
  ['--fg-focus-glow', '聚焦光晕', 'Focus glow'],
]
const shapeCode = shapes.map(shape => `<div class="fg-glass fg-glass--${shape}">${shape[0]?.toUpperCase() + shape.slice(1)}</div>`).join('\n')
const glassCode = '<div class="fg-card">Independent object</div>'
const insetCode = `<input class="fg-input" aria-label="Inset field" value="Inset field">
<button type="button" class="fg-button fg-button--flat">Solid action</button>`
const depthCode = `.independent-object { box-shadow: var(--fg-shadow-v5); }
.major-overlay { box-shadow: var(--fg-overlay-shadow); }
.on-hover { box-shadow: var(--fg-hover-glow); }`
</script>

<template>
  <section class="kit-materials" aria-labelledby="materials-title">
    <h2 id="materials-title">{{ copy('视觉材质', 'Visual Materials') }}</h2>
    <p class="kit-section-lead">{{ copy('可跨载体复用的纯静态表面与质感配方。动态光效与交互动效已统一归入「交互与动效」。', 'Reusable static surface and texture recipes. Dynamic lighting and motion capabilities live under Interaction & Motion.') }}</p>
    <div class="kit-materials-links">
      <RouterLink :to="{ query: { ...$route.query, section: 'interaction-motion' }, hash: '' }">{{ copy('前往交互与动效（扫描光 / 激光高光）', 'View Interaction & Motion (Scan Light / Laser Glow)') }}</RouterLink>
      <RouterLink v-if="isDev" to="/themes/flat-glass/material">{{ copy('开发材质说明', 'Developer material notes') }} <ElIcon aria-hidden="true"><TopRight /></ElIcon></RouterLink>
    </div>

    <MaterialShowcaseContainer id="component-surface" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h3>{{ copy('V5 Glass 与材质层级', 'V5 Glass and surface hierarchy') }}</h3>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('玻璃', 'Glass') }}</span>
            <span class="fg-tag">{{ copy('原始复现', 'Reconstructed') }}</span>
            <span class="fg-tag">{{ copy('主题专属', 'Theme-specific') }}</span>
          </div>
        </div>
      </template>
      <p>{{ copy('独立物件使用完整玻璃，内部内容用轻表面，输入和选择触发器用凹槽。', 'Use full glass for independent objects, quiet surfaces for nested content and inset treatments for fields.') }}</p>
      <ElSwitch v-model="light" :aria-label="copy('浅色背景', 'Light backdrop')" :active-text="copy('浅色背景', 'Light backdrop')" :inactive-text="copy('深色背景', 'Dark backdrop')" />
      <div class="kit-material-stage">
        <MaterialShowcaseContainer as="section" data-spec-group="glass">
          <div class="kit-stage-backdrop" :class="{ 'kit-light-stage': light }">
            <div class="fg-card kit-glass-example"><span>A · Glass</span><strong>{{ copy('独立物件', 'Independent object') }}</strong></div>
          </div>
          <template #spec>
            <p>{{ copy('独立 Card 和主要浮层使用完整玻璃。左上与右下亮、右上与左下暗，背景滤镜关闭。', 'Use full glass for independent cards and major overlays. Top-left and bottom-right are light, and the other corners are dark. The backdrop filter is disabled.') }}</p>
            <ol class="kit-layer-list">
              <li v-for="layer in layers" :key="layer.name">
                <code>{{ layer.name }}</code>
                <span>{{ layer.geometry.at ?? layer.geometry.angle }}<template v-if="layer.name === 'edge-fallback-base'"> · --fg-border-start → --fg-border-end</template></span>
              </li>
            </ol>
            <ShowcaseReferences :foundations="ownership.materials.surface.foundations" />
          </template>
          <template #code>
            <CodeBlock title="Native CSS" :code="glassCode" />
            <CodeBlock title="V5 Glass · Tokens" code="--fg-glass-background&#10;--fg-border-start&#10;--fg-border-end" />
          </template>
          <template #usage>
            <div class="kit-glass-fallback"><strong>Gradient fallback</strong><span>{{ copy('渐变回退', 'Fallback') }}</span></div>
            <p>{{ copy('缺少复合背景变量时，浮层适配器使用两色渐变。', 'Overlays fall back to a two-color gradient when the layered background variable is unavailable.') }}</p>
          </template>
        </MaterialShowcaseContainer>
        <MaterialShowcaseContainer as="section" data-spec-group="quiet">
          <div class="kit-stage-backdrop" :class="{ 'kit-light-stage': light }">
            <div class="fg-surface fg-surface--compact kit-quiet-example"><span>B · Solid</span><strong>{{ copy('轻表面', 'Quiet surface') }}</strong></div>
          </div>
          <template #spec>
            <p>{{ copy('嵌套内容使用 .fg-surface。Element Plus 普通短浮层使用 --fg-surface-base 和较轻的投影。', 'Use .fg-surface for nested content. Element Plus short poppers use --fg-surface-base and a light shadow.') }}</p>
          </template>
          <template #code>
            <CodeBlock title="Native CSS" :code="sampleById('surface')?.nativeCode ?? ''" />
            <CodeBlock :title="copy('轻表面 Token', 'Quiet surface tokens')" code="--fg-surface-tint-start&#10;--fg-surface-deep&#10;--fg-surface-base&#10;--fg-popper-shadow" />
          </template>
          <template #usage>
            <div class="fg-surface fg-surface--spec kit-usage-surface">
              <strong>{{ copy('规格表面', 'Spec surface') }}</strong>
              <p>{{ copy('嵌套内容使用轻表面。', 'Use quiet surfaces for nested content.') }}</p>
            </div>
            <div class="fg-surface fg-surface--note kit-usage-surface">
              <strong>{{ copy('注释表面', 'Note surface') }}</strong>
              <p>{{ copy('比规格更轻的一层。', 'A lighter layer than the spec surface.') }}</p>
            </div>
          </template>
        </MaterialShowcaseContainer>
        <MaterialShowcaseContainer as="section" data-spec-group="inset">
          <div class="kit-stage-backdrop" :class="{ 'kit-light-stage': light }">
            <div class="kit-inset-example">
              <label for="kit-inset">C · Inset</label>
              <input id="kit-inset" class="fg-input" :value="copy('嵌入字段', 'Inset field')" />
              <button type="button" class="fg-button fg-button--flat">{{ copy('Solid 操作', 'Solid action') }}</button>
            </div>
          </div>
          <template #spec>
            <p>{{ copy('输入和选择触发器使用凹槽。常规 Solid 动作使用 .fg-button--flat。Element Plus 将输入表面应用于 .el-input__wrapper 和 .el-select__wrapper。', 'Use inset styling for fields and select triggers, and .fg-button--flat for common Solid actions. Element Plus applies the inset fill to .el-input__wrapper and .el-select__wrapper.') }}</p>
          </template>
          <template #code>
            <CodeBlock title="Native CSS" :code="insetCode" />
            <CodeBlock :title="copy('凹槽 Token', 'Inset tokens')" code="--fg-surface-base&#10;--fg-border-strong&#10;--fg-focus-halo" />
          </template>
          <template #usage>
            <div class="kit-usage-inset">
              <label class="kit-usage-inset-label" for="kit-usage-input">{{ copy('嵌入字段', 'Inset field') }}</label>
              <input id="kit-usage-input" class="fg-input" :placeholder="copy('输入内容', 'Enter value')" />
              <button type="button" class="fg-button fg-button--flat">{{ copy('Solid 操作', 'Solid action') }}</button>
            </div>
          </template>
        </MaterialShowcaseContainer>
      </div>
      <MaterialShowcaseContainer as="section" data-spec-group="depth">
        <template #heading><h4>{{ copy('深度与内缘', 'Depth & inset edge') }}</h4></template>
        <div class="kit-depth-row">
          <div v-for="[token, cn, en] in depthSamples" :key="token" class="kit-depth-chip" :style="{ boxShadow: 'var(' + token + ')' }">{{ copy(cn, en) }}</div>
          <div class="kit-depth-chip kit-rim-chip">{{ copy('内缘高光', 'Inset edge') }}</div>
        </div>
        <template #spec>
          <p>{{ copy('内描边沿物件圆角延伸。独立物件和主要浮层使用对应的复合阴影，悬停和键盘聚焦有各自的光晕。', 'The inner rim follows the object radius. Independent objects and major overlays use their own layered shadows. Hover and keyboard focus have separate glows.') }}</p>
        </template>
        <template #code>
          <CodeBlock title="CSS" :code="depthCode" />
          <CodeBlock :title="copy('深度与内缘 Token', 'Depth & inset edge tokens')" :code="[...depthSamples.map(([token]) => token), '--fg-edge-inner'].join('\n')" />
          <CodeBlock :title="'V5 + Radius'" :code="shapeCode" />
        </template>
        <template #usage>
          <p>{{ copy('V5 边缘配方应用于 Foundations 已有的圆角。', 'The V5 edge recipe uses the existing Foundation radii.') }}</p>
          <div class="kit-material-shapes">
            <div v-for="shape in shapes" :key="shape" :class="['fg-glass', 'fg-glass--' + shape]">{{ shape[0]?.toUpperCase() + shape.slice(1) }}</div>
          </div>
        </template>
      </MaterialShowcaseContainer>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer id="component-metallic" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h3>{{ copy('金属高光', 'Metallic Highlight') }}</h3>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('金属', 'Metallic') }}</span>
            <span class="fg-tag">{{ copy('原始复现', 'Reconstructed') }}</span>
            <span class="fg-tag">{{ copy('主题专属', 'Theme-specific') }}</span>
          </div>
        </div>
      </template>
      <div class="kit-material-shapes"><span class="fg-metallic-highlight" aria-hidden="true" /></div>
      <template #spec>
        <p>{{ copy('金属高光沿用主题的芯片表面与边缘变量。物理金属色独立于强调色，保持金 / 玫瑰金 / 拉丝银质感。', 'The metallic highlight uses the theme’s chip surface and edge tokens, keeping physical metal hues independent of accent colors.') }}</p>
        <ShowcaseReferences :foundations="ownership.materials.metallic.foundations" />
      </template>
      <template #code>
        <CodeBlock title="Native CSS" code='<span class="fg-metallic-highlight" aria-hidden="true"></span>' />
        <CodeBlock :title="copy('金属高光 Token', 'Metallic highlight tokens')" :code="ownership.materials.metallic.tokens.join('\n')" />
      </template>
      <template #usage>
        <RouterLink :to="{ query: { ...$route.query, section: 'layouts-blocks' }, hash: '#component-payment-card' }">{{ copy('信用卡区块示例', 'Payment card block example') }}</RouterLink>
      </template>
    </MaterialShowcaseContainer>
  </section>
</template>

<style scoped>
.kit-materials article { padding: var(--fg-space-6) 0; border-block-start: 1px solid var(--fg-divider); }
.kit-materials h3 { margin: 0; }
.kit-materials p { color: var(--fg-text-secondary); }
.kit-materials code { display: inline-block; max-width: 100%; overflow-wrap: anywhere; }
.kit-section-lead { margin: var(--fg-space-2) 0 var(--fg-space-3); }
.kit-materials-links { display: flex; flex-wrap: wrap; gap: var(--fg-space-4); margin-bottom: var(--fg-space-4); font-size: 13px; }
.kit-materials-links a { text-decoration: underline; text-underline-offset: 0.2em; }
.kit-item-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-2); margin-bottom: var(--fg-space-2); }
.kit-provenance { display: flex; flex-wrap: wrap; gap: var(--fg-space-1); }
.kit-material-stage { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: var(--fg-space-4); margin: var(--fg-space-4) 0; }
.kit-stage-backdrop { background: #202024; padding: var(--fg-space-4); border-radius: var(--fg-radius-standard); }
.kit-light-stage { background: #ececf0; }
.kit-glass-example, .kit-quiet-example, .kit-inset-example { display: flex; flex-direction: column; justify-content: center; align-items: start; gap: var(--fg-space-2); min-width: 0; min-height: 162px; }
.kit-glass-example, .kit-quiet-example { padding: var(--fg-space-4); }
.kit-quiet-example, .kit-inset-example { background: var(--fg-surface-deep); color: var(--fg-text-primary); }
.kit-inset-example { padding: var(--fg-space-3); border: 1px solid var(--fg-divider); border-radius: var(--fg-radius-standard); }
.kit-inset-example input { width: 100%; min-width: 0; }
.kit-material-shapes { display: flex; flex-wrap: wrap; gap: var(--fg-space-4); }
.kit-material-shapes > div { display: grid; place-items: center; min-width: 88px; min-height: 54px; }
.kit-depth-row { display: flex; flex-wrap: wrap; gap: var(--fg-space-4); margin-block-end: var(--fg-space-4); }
.kit-depth-chip { position: relative; padding: var(--fg-space-3); border-radius: var(--fg-radius-compact); background: var(--fg-surface-base); }
.kit-rim-chip::before { content: ""; position: absolute; inset: 1.5px; border: 1px solid var(--fg-edge-inner); border-radius: inherit; pointer-events: none; }
.kit-glass-fallback { --fg-glass-background: initial; display: grid; gap: 4px; padding: var(--uds-space-4); border: 1px solid var(--fg-border-strong); border-radius: var(--fg-radius-card); background: var(--fg-glass-background, linear-gradient(135deg, var(--fg-surface-base), var(--fg-surface-lower-right))); }
.kit-glass-fallback strong, .fg-grid--2 .fg-card strong { display: block; font-size: 15px; }
.kit-glass-fallback span, .fg-grid--2 .fg-card span { color: var(--fg-text-secondary); font-size: 12px; }
.kit-usage-surface { min-width: 0; }
.kit-usage-surface + .kit-usage-surface { margin-top: var(--fg-space-3); }
.kit-usage-inset { display: grid; gap: var(--fg-space-2); max-width: 320px; }
.kit-usage-inset-label { color: var(--fg-text-secondary); font-size: 12px; }
.kit-layer-list { display: grid; gap: var(--fg-space-2); }
.kit-layer-list span { margin-inline-start: var(--fg-space-2); color: var(--fg-text-secondary); }
</style>
