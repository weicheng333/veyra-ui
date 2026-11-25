<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { TopRight } from '@element-plus/icons-vue'
import theme from '../../../../packages/theme-flat-glass/tokens/theme.tokens.json'
import LaserCardShowcase from './LaserCardShowcase.vue'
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
const scanDirections = [
  { id: 'vertical', label: ['纵向', 'Vertical'], selector: 'fg-scan', note: ['横线从上往下扫过。', 'A horizontal line sweeps from top to bottom.'] },
  { id: 'horizontal', label: ['横向', 'Horizontal'], selector: 'fg-scan fg-scan--horizontal', note: ['竖线从左往右扫过。', 'A vertical line sweeps from left to right.'] },
] as const
const scanSnippet = (selector: string) => `<div class="fg-card ${selector}">Scan Light</div>`
</script>

<template>
  <section class="kit-materials" aria-labelledby="materials-title">
    <h2 id="materials-title">Style Materials</h2>
    <RouterLink v-if="isDev" to="/themes/flat-glass/material">{{ copy('开发材质说明', 'Developer material notes') }} <ElIcon aria-hidden="true"><TopRight /></ElIcon></RouterLink>
    <MaterialShowcaseContainer id="component-surface" class="component-anchor">
      <template #heading><h3>{{ copy('V5 Glass 与材质层级', 'V5 Glass and surface hierarchy') }}</h3></template>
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

    <MaterialShowcaseContainer id="component-scan" class="component-anchor">
      <template #heading><h3>{{ copy('扫描光', 'Scan Light') }}</h3></template>
      <div class="kit-scan-groups">
        <MaterialShowcaseContainer v-for="direction in scanDirections" :key="direction.id" as="section" :data-spec-group="direction.id">
          <div class="kit-material-shapes"><div class="fg-card" :class="direction.selector">{{ copy(direction.label[0], direction.label[1]) }}</div></div>
          <template #spec>
            <p>{{ copy(direction.note[0], direction.note[1]) }} {{ copy('每次循环约 3.4 秒。扫描线随配色变化，开启减少动效后隐藏。', 'Each loop takes about 3.4 seconds. The palette colors the scan line, and reduced motion hides it.') }}</p>
            <ShowcaseReferences :foundations="ownership.materials.scan.foundations" />
          </template>
          <template #code>
            <CodeBlock title="Native CSS" :code="scanSnippet(direction.selector)" />
            <CodeBlock :title="copy('扫描光 Token', 'Scan tokens')" :code="ownership.materials.scan.tokens.join('\n')" />
          </template>
          <template #usage>
            <RouterLink :to="{ query: { ...$route.query, section: 'examples' }, hash: '#component-device-status' }">{{ copy('设备状态示例', 'Device status example') }}</RouterLink>
          </template>
        </MaterialShowcaseContainer>
      </div>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer id="component-metallic" class="component-anchor">
      <template #heading><h3>{{ copy('金属高光', 'Metallic Highlight') }}</h3></template>
      <div class="kit-material-shapes"><span class="fg-metallic-highlight" aria-hidden="true" /></div>
      <template #spec>
        <p>{{ copy('金属高光沿用主题的芯片表面与边缘变量。', 'The metallic highlight uses the theme’s chip surface and edge tokens.') }}</p>
        <ShowcaseReferences :foundations="ownership.materials.metallic.foundations" />
      </template>
      <template #code>
        <CodeBlock title="Native CSS" code='<span class="fg-metallic-highlight" aria-hidden="true"></span>' />
        <CodeBlock :title="copy('金属高光 Token', 'Metallic highlight tokens')" :code="ownership.materials.metallic.tokens.join('\n')" />
      </template>
      <template #usage>
        <RouterLink :to="{ query: { ...$route.query, section: 'examples' }, hash: '#component-payment-card' }">{{ copy('信用卡示例', 'Payment card example') }}</RouterLink>
      </template>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer id="component-laser" class="component-anchor">
      <template #heading><h3>{{ copy('激光高光', 'Laser highlight') }}</h3></template>
      <LaserCardShowcase />
      <p>{{ copy('悬停或按 Tab 聚焦时触发一次高光。减少动态效果开启时停用光扫。', 'Hover or focus with Tab for a single highlight pass. Reduced motion disables the sweep.') }}</p>
      <template #spec>
        <p>{{ copy('用于独立物件的单次反光，避免与扫描光叠加。此项目的高光色与轨迹由现有 CSS 配方提供。', 'Use one highlight pass on an independent object. Avoid stacking it with Scan Light. The current CSS recipe defines the highlight color and track.') }}</p>
        <ShowcaseReferences :foundations="ownership.materials.laser.foundations" />
      </template>
      <template #code>
        <CodeBlock title="Native CSS" :code="sampleById('laser')?.nativeCode ?? ''" />
      </template>
      <template #usage><RouterLink :to="{ query: { ...$route.query, section: 'examples' }, hash: '#component-payment-card' }">{{ copy('信用卡示例', 'Payment card example') }}</RouterLink></template>
    </MaterialShowcaseContainer>
  </section>
</template>

<style scoped>
.kit-materials article { padding: var(--fg-space-6) 0; border-block-start: 1px solid var(--fg-divider); }
.kit-materials h3 { margin-top: 0; }
.kit-materials p { color: var(--fg-text-secondary); }
.kit-materials code { display: inline-block; max-width: 100%; overflow-wrap: anywhere; }
.kit-material-stage, .kit-scan-groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr)); gap: var(--fg-space-4); margin: var(--fg-space-4) 0; }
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
