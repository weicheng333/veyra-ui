<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { Check, CloseBold, CopyDocument, InfoFilled, WarningFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import FoundationSection from './FoundationSection.vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationTokens from './FoundationTokens.vue'
import { colorGroups } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'

const { copy, values } = useFoundationShowcase()
const tokens = colorGroups.flatMap(group => group.colors.map(([token]) => token))
const swatchId = useId()
const colorsRoot = ref<HTMLElement>()
const copyFeedback = ref('')
const copiedField = ref('')
const accentApplied = ref(false)
const statusIcons = {
  '--fg-status-success': Check,
  '--fg-status-warning': WarningFilled,
  '--fg-status-danger': CloseBold,
  '--fg-accent-cyan': InfoFilled,
}
function hexValue(color: Color) {
  const channels = color[3] < 1 ? color : color.slice(0, 3)
  return '#' + channels.map(channel => Math.round(channel * 255).toString(16).padStart(2, '0')).join('')
}
const swatches = computed(() => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) return {}
  const canvas = readColor(context, values.value['--fg-canvas'] ?? '')
  return Object.fromEntries(tokens.map(token => {
    const css = values.value[token] ?? ''
    const color = readColor(context, css)
    const value = css.startsWith('#') || !color ? css : hexValue(color)
    // Choose the higher-contrast ink over the composited swatch (including its canvas for alpha).
    const ink = color && canvas && luminance(over(color, canvas)) > Math.sqrt(0.0525) - 0.05 ? '#000' : '#fff'
    return [token, { value, ink }]
  }))
})
const contrastGroups = {
  accent: [['action', '按钮文字 / 主按钮底色', 'Action label / Primary button']],
  text: [
    ['primary', '主文字 / 画布', 'Primary text / Canvas'],
    ['secondary', '次级文字 / 表面', 'Secondary text / Surface'],
    ['muted', '弱化文字 / 表面', 'Muted text / Surface'],
  ],
} as const
const ratios = ref<Record<string, number>>({})
const specNotes = {
  accent: ['主色和深浅色阶映射到 Element Plus 的 --el-color-primary 及其别名。实心主按钮的底色由适配器混合。', 'The accent and its scale map to --el-color-primary and its Element Plus aliases. The adapter mixes the fill for solid primary buttons.'],
  semantic: ['成功、提示和错误分别用于对应的状态反馈，并配合文字或图标。Element Plus 的 Warning Alert 使用提示色。', 'Pair success, warning and error colors with text or icons. Element Plus warning alerts use the warning token.'],
  surface: ['画布与表面提供层级。Element Plus 输入框和短浮层使用 --fg-surface-base，遮罩使用 --el-mask-color。', 'Canvas and surface colors establish layers. Element Plus fields and short poppers use --fg-surface-base. The overlay mask uses --el-mask-color.'],
  text: ['主文字、常规文字与次级文字映射到 Element Plus 的 --el-text-color-*。控件边框映射到 --el-border-color，分隔线使用 --fg-divider。', 'Primary, regular and secondary text map to the Element Plus --el-text-color-* variables. Control borders map to --el-border-color, and dividers use --fg-divider.'],
} as const

function contrastPairs(group: typeof colorGroups[number]['id']) {
  return group === 'accent' || group === 'text' ? contrastGroups[group] : []
}

type Color = [number, number, number, number]

function readColor(context: CanvasRenderingContext2D, css: string): Color | undefined {
  if (!CSS.supports('color', css)) return
  context.fillStyle = css
  // Read the canonical RGBA channels before rasterization can round premultiplied RGB.
  const rgba = /^rgba\((.+)\)$/.exec(context.fillStyle)?.[1]
  if (rgba) {
    const [r, g, b, alpha] = rgba.split(',').map(Number)
    if (r !== undefined && g !== undefined && b !== undefined && alpha !== undefined) return [r / 255, g / 255, b / 255, alpha]
  }
  context.clearRect(0, 0, 1, 1)
  context.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  if (r === undefined || g === undefined || b === undefined || a === undefined) return
  return [r / 255, g / 255, b / 255, a / 255]
}

function over([r, g, b, alpha]: Color, [br, bg, bb]: Color): Color {
  return [r * alpha + br * (1 - alpha), g * alpha + bg * (1 - alpha), b * alpha + bb * (1 - alpha), 1]
}

function luminance(color: Color) {
  const [r = 0, g = 0, b = 0] = color.slice(0, 3).map(channel => channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function readContrast() {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) return
  const canvas = readColor(context, values.value['--fg-canvas'] ?? '')
  if (!canvas || canvas[3] !== 1) return
  const measured: Record<string, number> = {}
  for (const [id] of [...contrastGroups.accent, ...contrastGroups.text]) {
    const node = colorsRoot.value?.querySelector('[data-contrast="' + id + '"]')
    if (!node) continue
    const style = getComputedStyle(node)
    const base = readColor(context, style.backgroundColor)
    const text = readColor(context, style.color)
    if (!base || !text) continue
    const background = over(base, canvas)
    const lum = [luminance(background), luminance(over(text, background))]
    measured[id] = (Math.max(...lum) + 0.05) / (Math.min(...lum) + 0.05)
  }
  ratios.value = measured
}

watch(values, () => {
  copiedField.value = ''
  readContrast()
}, { flush: 'post' })

async function copyColor(field: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedField.value = field
    copyFeedback.value = copy('已复制 ', 'Copied ') + text
  } catch {
    copyFeedback.value = copy('无法访问剪贴板，请手动选择文字。', 'Clipboard unavailable. Select the text to copy it.')
    ElMessage.warning(copyFeedback.value)
  }
}
</script>

<template>
  <FoundationSection id="colors" :title="copy('颜色', 'Colors')" :description="copy('按用途选色。在当前配色中对照主色、状态、表面与文字。', 'Choose by role. Compare accent, status, surface and text in the current palette.')">
    <div ref="colorsRoot" class="fnd-color-groups">
      <p class="sr-only" role="status">{{ copyFeedback }}</p>
      <MaterialShowcaseContainer
        v-for="group in colorGroups"
        :key="group.id"
        as="div"
        class="fnd-color-group"
        :data-color-group="group.id"
        :data-spec-group="group.id"
      >
        <template #heading><h4>{{ copy(group.title[0], group.title[1]) }}</h4></template>
        <ul class="fnd-swatches fnd-list">
          <li v-for="[token, zh, en] in group.colors" :key="token" :data-swatch-token="token">
            <button
              type="button"
              class="fnd-swatch-button"
              :disabled="!swatches[token]?.value"
              :title="copy('复制色值', 'Copy color value')"
              :aria-label="copy('复制色值 ', 'Copy color value ') + copy(zh, en) + ' ' + (swatches[token]?.value ?? '')"
              :aria-describedby="swatchId + token"
              @click="copyColor(token, swatches[token]?.value ?? '')"
            >
              <span class="fnd-swatch-fill" :style="{ backgroundColor: 'var(' + token + ')', color: swatches[token]?.ink }">
                <code data-color-value>{{ swatches[token]?.value || '—' }}</code>
                <ElIcon :size="16" aria-hidden="true"><Check v-if="copiedField === token" /><CopyDocument v-else /></ElIcon>
                <code :id="swatchId + token" class="fnd-swatch-token">{{ token }}</code>
              </span>
            </button>
            <strong>{{ copy(zh, en) }}</strong>
          </li>
        </ul>
        <template #spec>
          <template v-if="contrastPairs(group.id).length">
            <h5>{{ copy('文字对比度', 'Text contrast') }}</h5>
            <dl class="fnd-measures fnd-contrast">
              <div v-for="[id, zh, en] in contrastPairs(group.id)" :key="id">
                <dt>{{ copy(zh, en) }}</dt>
                <dd :data-contrast-result="id">
                  <template v-if="ratios[id] !== undefined">
                    <strong>{{ ratios[id]?.toFixed(2) }}:1</strong>
                    <small>{{ (ratios[id] ?? 0) >= 4.5 ? copy('达标', 'Meets target') : copy('低于目标', 'Below target') }}</small>
                  </template>
                  <template v-else>—</template>
                </dd>
              </div>
            </dl>
            <p class="fnd-note">{{ copy('按样例的计算颜色和实色底测量。结果适用于默认状态。渐变与玻璃需要按实际背景复核。', 'Measured from sample styles over solid fills in the default state. Review gradients and glass against their actual backgrounds.') }} <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">WCAG AA · 4.5:1</a></p>
          </template>
          <p>{{ copy(specNotes[group.id][0], specNotes[group.id][1]) }}</p>
          <FoundationTokens :title="copy(group.title[0] + ' CSS 映射', group.title[1] + ' CSS mapping')" :tokens="group.colors.map(([token]) => token)" />
        </template>
        <template #usage>
          <div v-if="group.id === 'accent'" class="fnd-color-use">
            <ElButton type="primary" data-contrast="action" :aria-pressed="accentApplied" @click="accentApplied = !accentApplied">{{ accentApplied ? copy('已设为首选', 'Preferred') : copy('设为首选', 'Mark preferred') }}</ElButton>
            <ElButton disabled>{{ copy('不可用', 'Unavailable') }}</ElButton>
            <p class="fnd-note">{{ copy('深浅色阶提供通用状态映射。实心主按钮由适配器混合底色，使用实际按压与悬停样式。', 'The scale supplies state aliases. The solid primary button uses the adapter’s mixed fill for hover and press.') }}</p>
          </div>
          <div v-else-if="group.id === 'semantic'" class="fnd-color-use">
            <span v-for="[token, zh, en] in group.colors" :key="token" class="fnd-status" :style="{ '--sample-status': 'var(' + token + ')' }"><ElIcon aria-hidden="true"><component :is="statusIcons[token]" /></ElIcon>{{ copy(zh, en) }}</span>
            <ElAlert :title="copy('网络连接不稳定，稍后重试。', 'Connection unstable. Try again shortly.')" type="warning" show-icon :closable="false" />
          </div>
          <div v-else-if="group.id === 'surface'" class="fnd-color-use">
            <ElInput :aria-label="copy('凹槽输入示例', 'Inset field example')" :model-value="copy('工作室', 'Studio')" readonly class="fnd-field" />
            <ElPopover trigger="click" placement="top" :content="copy('普通短浮层使用不透明表面。', 'Short poppers use an opaque surface.')">
              <template #reference><ElButton>{{ copy('查看浮层', 'Open popper') }}</ElButton></template>
            </ElPopover>
          </div>
          <div v-else class="fnd-color-use fnd-text-use">
            <span class="fnd-text-primary" data-contrast="primary">{{ copy('项目名称', 'Project name') }}</span>
            <span class="fnd-text-secondary" data-contrast="secondary">{{ copy('上次更新于今天', 'Updated today') }}</span>
            <span class="fnd-text-muted" data-contrast="muted">{{ copy('内部使用', 'Internal use') }}</span>
          </div>
        </template>
      </MaterialShowcaseContainer>
    </div>
  </FoundationSection>
</template>
