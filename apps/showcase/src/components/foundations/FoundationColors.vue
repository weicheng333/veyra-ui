<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { Check, CopyDocument } from '@element-plus/icons-vue'
import { VIcon as FlatIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VIcon as SoftIcon } from '@veyra-ui/theme-soft-relief/icon'
import FoundationSection from './FoundationSection.vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationTokens from './FoundationTokens.vue'
import { colorGroups as fgColorGroups, softReliefColorGroups } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'
import type { ThemeManifestAsset } from '../../data/themeTaxonomy'

defineProps<{ asset?: ThemeManifestAsset }>()

const { copy, values, themeId } = useFoundationShowcase()
const isSoft = computed(() => themeId === 'soft-relief')
const VIcon = computed(() => isSoft.value ? SoftIcon : FlatIcon)
const activeGroups = computed(() => (isSoft.value ? softReliefColorGroups : fgColorGroups))
const tokens = computed(() => activeGroups.value.flatMap(group => group.colors.map(([token]) => token)))
const swatchId = useId()
const copiedField = ref('')
const copyFeedback = ref('')

type Color = [number, number, number, number]

function hexValue(color: Color) {
  const channels = color[3] < 1 ? color : color.slice(0, 3)
  return '#' + channels.map(channel => Math.round(channel * 255).toString(16).padStart(2, '0')).join('')
}

function readColor(context: CanvasRenderingContext2D, css: string): Color | undefined {
  if (!css || !CSS.supports('color', css)) return
  context.fillStyle = css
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

function contrastRatio(fgColor: Color | undefined, bgColor: Color | undefined): number | undefined {
  if (!fgColor || !bgColor) return
  const composed = over(fgColor, bgColor)
  const l1 = luminance(bgColor)
  const l2 = luminance(composed)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

const canvasToken = computed(() => isSoft.value ? '--bg' : '--fg-canvas')
const surfaceToken = computed(() => isSoft.value ? '--lk-panel' : '--fg-surface-base')

const swatches = computed(() => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) return {}
  const canvas = readColor(context, values.value[canvasToken.value] ?? '')
  return Object.fromEntries(tokens.value.map(token => {
    const css = values.value[token] ?? ''
    const color = readColor(context, css)
    const value = css.startsWith('#') || !color ? css : hexValue(color)
    const ink = color && canvas && luminance(over(color, canvas)) > Math.sqrt(0.0525) - 0.05 ? '#000' : '#fff'
    return [token, { value, ink }]
  }))
})

const contrastGroups = {
  accent: [['action', '操作文字 / 强调色底', 'Action label / Accent fill']],
  text: [
    ['primary', '主文字 / 画布', 'Primary text / Canvas'],
    ['secondary', '次级文字 / 面板', 'Secondary text / Surface'],
    ['muted', '弱化文字 / 面板', 'Muted text / Surface'],
  ],
} as const

const ratios = computed<Record<string, number>>(() => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) return {}
  const canvas = readColor(context, values.value[canvasToken.value] ?? '')
  const surface = readColor(context, values.value[surfaceToken.value] ?? '')
  if (!canvas) return {}
  const bg = surface ? over(surface, canvas) : canvas
  const accent = readColor(context, values.value[isSoft.value ? '--accent' : '--fg-accent-primary'] ?? '')
  const textPrimary = readColor(context, values.value[isSoft.value ? '--fg' : '--fg-text-primary'] ?? '')
  const textSecondary = readColor(context, values.value[isSoft.value ? '--muted' : '--fg-text-secondary'] ?? '')
  const textMuted = readColor(context, values.value[isSoft.value ? '--muted' : '--fg-text-muted'] ?? '')
  const whiteInk: Color = [1, 1, 1, 1]
  const actionInk = isSoft.value
    ? (readColor(context, values.value['--bg'] ?? '') ?? whiteInk)
    : whiteInk

  const out: Record<string, number> = {}
  const actionRatio = accent ? contrastRatio(actionInk, over(accent, canvas)) : undefined
  const primaryRatio = contrastRatio(textPrimary, canvas)
  const secondaryRatio = contrastRatio(textSecondary, bg)
  const mutedRatio = contrastRatio(textMuted, bg)
  if (actionRatio !== undefined) out.action = actionRatio
  if (primaryRatio !== undefined) out.primary = primaryRatio
  if (secondaryRatio !== undefined) out.secondary = secondaryRatio
  if (mutedRatio !== undefined) out.muted = mutedRatio
  return out
})

const specNotes = computed(() => isSoft.value
  ? {
      accent: ['--accent 与 Element Plus --el-color-primary 联动；--lk-glow 提供明/暗动态物理轮廓光色（琥珀金 / 靛蓝）。', '--accent maps to --el-color-primary while --lk-glow switches physical rim lighting between Amber Light and Indigo Dark.'],
      semantic: ['成功、提示、错误与信息色直接采用适配器语义映射，并始终配合文字或图标共同表达状态。', 'Success, warning, danger and info map through the theme adapter and always pair with labels or icons.'],
      surface: ['--bg 为连续插值画布，--lk-panel 专用于高可读实底面板与浮层，--soft 用于轨道与次级填充。', '--bg provides the interpolated canvas while --lk-panel serves opaque poppers and --soft fills recessed tracks.'],
      text: ['主文字（--fg）与次级文字（--muted）映射至 --el-text-color-*；--line 用于发丝分隔线，--strong-line 用于控件边框。', 'Primary (--fg) and muted (--muted) text feed --el-text-color-*; --line forms hairlines and --strong-line marks control borders.'],
    }
  : {
      accent: ['主色和深浅色阶映射到 Element Plus 的 --el-color-primary 及其别名。实心主按钮的底色由适配器混合。', 'The accent and its scale map to --el-color-primary and its Element Plus aliases. The adapter mixes the fill for solid primary buttons.'],
      semantic: ['成功、提示和错误分别用于对应的状态反馈，并配合文字或图标。Element Plus 的 Warning Alert 使用提示色。', 'Pair success, warning and error colors with text or icons. Element Plus warning alerts use the warning token.'],
      surface: ['画布与表面提供层级。Element Plus 输入框和短浮层使用 --fg-surface-base，遮罩使用 --el-mask-color。', 'Canvas and surface colors establish layers. Element Plus fields and short poppers use --fg-surface-base. The overlay mask uses --el-mask-color.'],
      text: ['主文字、常规文字与次级文字映射到 Element Plus 的 --el-text-color-*。控件边框映射到 --el-border-color，分隔线使用 --fg-divider。', 'Primary, regular and secondary text map to the Element Plus --el-text-color-* variables. Control borders map to --el-border-color, and dividers use --fg-divider.'],
    })

function contrastPairs(group: string) {
  return group === 'accent' || group === 'text' ? contrastGroups[group] : []
}

watch(values, () => {
  copiedField.value = ''
}, { flush: 'post' })

async function copyColor(field: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedField.value = field
    copyFeedback.value = copy('已复制 ', 'Copied ') + text
  } catch {
    copyFeedback.value = copy('无法访问剪贴板，请手动选择文字。', 'Clipboard unavailable. Select the text to copy it.')
    const message = isSoft.value ? import('@veyra-ui/theme-soft-relief') : import('@veyra-ui/theme-flat-glass')
    void Promise.all([message, import('element-plus/theme-chalk/el-message.css')])
      .then(([theme]) => theme.VMessage.warning(copyFeedback.value))
      .catch(() => { /* The live region already provides clipboard feedback. */ })
  }
}
</script>

<template>
  <FoundationSection id="color" :asset="asset" :title="copy('色彩体系', 'Color System')" :description="copy('按用途选色。在当前配色中对照主色、状态、表面与文字，点击色卡可复制色值。', 'Choose by role. Compare accent, status, surface and text tokens in the current palette; click any swatch to copy.')">
    <div class="fnd-color-groups">
      <p class="sr-only" role="status">{{ copyFeedback }}</p>
      <MaterialShowcaseContainer presentation="demo"
        v-for="group in activeGroups"
        :key="group.id"
        as="div"
        class="fnd-color-group"
        controls-in-heading
        :spec-label="copy(group.title[0] + ' CSS 映射', group.title[1] + ' CSS mapping')"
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
                <VIcon :size="16" aria-hidden="true"><Check v-if="copiedField === token" /><CopyDocument v-else /></VIcon>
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
            <p class="fnd-note">{{ copy('按实时解析颜色和实色底测算，适用默认阅读状态。', 'Measured from live resolved theme tokens against solid surfaces.') }} <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">WCAG AA · 4.5:1</a></p>
          </template>
          <p>{{ copy(specNotes[group.id as keyof typeof specNotes][0], specNotes[group.id as keyof typeof specNotes][1]) }}</p>
          </template>
<template #code><FoundationTokens :title="copy(group.title[0] + ' CSS 映射', group.title[1] + ' CSS mapping')" :tokens="group.colors.map(([token]) => token)" /></template>
      </MaterialShowcaseContainer>

      <MaterialShowcaseContainer presentation="demo" as="div" class="fnd-color-group" controls-in-heading
        :spec-label="copy('表面渐变 CSS 映射', 'Gradient CSS mapping')" data-color-group="gradient-ambient" data-spec-group="gradient-ambient">
        <template #heading><h4>{{ isSoft ? copy('表面光影渐变色板（归入色彩规范）', 'Surface & Rim Gradient Palette (Color Tokens)') : copy('强调渐变与画布环境光色值（V2.2 归入色彩规范）', 'Accent Gradient & Canvas Ambient Tint (V2.2 Color Tokens)') }}</h4></template>
        <div class="fnd-gradient-pair">
          <template v-if="isSoft">
            <div class="fnd-gradient-card">
              <div class="fnd-gradient-chip" style="background: var(--lk-raised)" aria-hidden="true" />
              <strong>{{ copy('凸起表面渐变', 'Raised surface gradient') }}</strong>
              <code>--lk-raised</code>
            </div>
            <div class="fnd-gradient-card">
              <div class="fnd-gradient-chip" style="background: var(--lk-well)" aria-hidden="true" />
              <strong>{{ copy('凹槽底色渐变', 'Recessed well gradient') }}</strong>
              <code>--lk-well</code>
            </div>
          </template>
          <template v-else>
            <div class="fnd-gradient-card">
              <div class="fnd-gradient-chip" style="background: var(--fg-accent-gradient)" aria-hidden="true" />
              <strong>{{ copy('强调渐变色', 'Accent gradient') }}</strong>
              <code>--fg-accent-gradient</code>
            </div>
            <div class="fnd-gradient-card">
              <div class="fnd-gradient-chip fg-canvas" aria-hidden="true" />
              <strong>{{ copy('画布环境光色值', 'Canvas ambient tint') }}</strong>
              <code>--fg-canvas-glow</code>
            </div>
          </template>
        </div>
        <template #spec>
          <p v-if="isSoft">{{ copy('明暗模式下通过 --p (0→1) 与 color-mix 连续插值计算凸面与凹面渐变，不作为独立视觉材质另建分类。', 'Continuously interpolated via --p (0→1) and color-mix across Light and Dark modes without duplicating visual materials.') }}</p>
          <p v-else>{{ copy('VEYRUI 分类字典，普通强调渐变与画布环境光属于色彩基础参数，不构成独立的可复用渐变材质配方。', 'Under the VEYRUI taxonomy, accent color gradients and canvas ambient tints are Foundation Color tokens rather than independent gradient surface materials.') }}</p>
          </template>

<template #code><FoundationTokens :title="copy('表面渐变 CSS 映射', 'Gradient CSS mapping')" :tokens="isSoft ? ['--lk-raised', '--lk-well'] : ['--fg-accent-gradient', '--fg-canvas-glow']" /></template>
      </MaterialShowcaseContainer>
    </div>
  </FoundationSection>
</template>

<style scoped>
.fnd-color-group .fnd-swatches { grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); }
.fnd-gradient-pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 14px; max-width: 520px; }
.fnd-gradient-card { display: grid; gap: 6px; padding: 12px; border: 1px solid var(--fg-divider); border-radius: var(--fg-radius-standard); }
.fnd-gradient-card code { font-size: 12px; color: var(--fg-text-secondary); }
.fnd-gradient-chip { height: 64px; border-radius: var(--fg-radius-compact); border: 1px solid var(--fg-divider); }
</style>
