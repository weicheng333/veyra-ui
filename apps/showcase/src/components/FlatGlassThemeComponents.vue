<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MagicStick } from '@element-plus/icons-vue'
import { VIcon, VSlider, VSwitch } from '@veyra-ui/theme-flat-glass'
import {
  applyThemeScanLight,
  attachThemeMagnetic,
  attachThemePointerGlow,
} from '@veyra-ui/theme-flat-glass/capabilities'
import '@veyra-ui/theme-flat-glass/capabilities/css'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import AssetMetaBadges from './AssetMetaBadges.vue'
import AssetRelationshipsList from './AssetRelationshipsList.vue'
import CodeBlock from './CodeBlock.vue'
import VisaCardShowcase from './VisaCardShowcase.vue'
import FgTelemetryGauge from './original/FgTelemetryGauge.vue'
import FgCommandBar, { type CommandBarItem } from './original/FgCommandBar.vue'
import visaSource from './VisaCardShowcase.vue?raw'
import gaugeSource from './original/FgTelemetryGauge.vue?raw'
import commandBarSource from './original/FgCommandBar.vue?raw'
import { THEME_PALETTES, type ThemePalette } from '../composables/useThemeCanvas'
import type { ResolvedAssetRelationship, ThemeManifestAsset } from '../data/themeTaxonomy'

defineProps<{
  asset: ThemeManifestAsset
  relations: readonly ResolvedAssetRelationship[]
  palette: ThemePalette
}>()

const emit = defineEmits<{ 'update:palette': [palette: ThemePalette] }>()
const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const paletteNames: Record<ThemePalette, [string, string]> = {
  smoked: ['烟熏', 'Smoked'],
  rose: ['玫瑰', 'Rose'],
  'polar-lavender': ['极地薰衣草', 'Polar Lavender'],
}

const cardScanEnabled = ref(true)
const gaugeValue = ref(68)
const gaugeGlow = ref(false)
const cmdMagnetic = ref(true)
const lastCommand = ref('')
const sampleCommands: CommandBarItem[] = [
  { id: 'palette', label: 'Switch Theme Palette', shortcut: '⌘P', group: 'Theme' },
  { id: 'studio', label: 'Open Motion Studio', shortcut: '⌘M', group: 'Effects' },
  { id: 'validate', label: 'Run Composition Validator', shortcut: '⌘V', group: 'Quality' },
]

const gaugeRef = ref<InstanceType<typeof FgTelemetryGauge> | null>(null)
const cmdRef = ref<InstanceType<typeof FgCommandBar> | null>(null)
const visaRef = ref<InstanceType<typeof VisaCardShowcase> | null>(null)
const switcherButtons = ref<HTMLElement[]>([])

let detachGaugeGlow: (() => void) | undefined
let detachCmdMag: (() => void) | undefined
let detachVisaScan: (() => void) | undefined
const cleanups: Array<() => void> = []

function syncGaugeEffect() {
  detachGaugeGlow?.()
  detachGaugeGlow = undefined
  if (gaugeGlow.value && gaugeRef.value?.rootEl) {
    detachGaugeGlow = attachThemePointerGlow(gaugeRef.value.rootEl)
  }
}

function syncCmdEffect() {
  detachCmdMag?.()
  detachCmdMag = undefined
  if (cmdMagnetic.value && cmdRef.value?.runButtonEl) {
    detachCmdMag = attachThemeMagnetic(cmdRef.value.runButtonEl)
  }
}

function syncVisaEffect() {
  detachVisaScan?.()
  detachVisaScan = undefined
  if (cardScanEnabled.value && visaRef.value?.cardEl) {
    detachVisaScan = applyThemeScanLight(visaRef.value.cardEl, { direction: 'horizontal' })
  }
}

onMounted(async () => {
  await nextTick()
  syncGaugeEffect()
  syncCmdEffect()
  syncVisaEffect()
  for (const btn of switcherButtons.value) {
    cleanups.push(attachThemeMagnetic(btn))
  }
})

watch(gaugeGlow, syncGaugeEffect)
watch(cmdMagnetic, syncCmdEffect)
watch(cardScanEnabled, syncVisaEffect)

onBeforeUnmount(() => {
  detachGaugeGlow?.()
  detachCmdMag?.()
  detachVisaScan?.()
  for (const fn of cleanups) fn()
})

const switcherThemeCode = `<!-- Pure Flat Glass Theme Markup (zero @veyra-ui/effects dependency) -->
<div class="fg-surface fg-surface--compact" role="group" aria-label="Theme palette">
  <button type="button" class="fg-button fg-control--compact">Smoked</button>
  <button type="button" class="fg-button fg-control--compact">Rose</button>
  <button type="button" class="fg-button fg-control--compact">Polar Lavender</button>
</div>`

const switcherEffectCode = `// Optional: attach @veyra-ui/effects/magnetic to any button element
import '@veyra-ui/effects/magnetic.css'
import { attachMagnetic } from '@veyra-ui/effects/magnetic'

const detach = attachMagnetic(buttonEl, { range: 16, strength: 0.16, maxOffset: 4 })`

const gaugeEffectCode = `// Optional: attach @veyra-ui/effects/pointer-glow from the outside
import '@veyra-ui/effects/pointer-glow.css'
import { attachPointerGlow } from '@veyra-ui/effects/pointer-glow'

const detach = attachPointerGlow(gaugeEl, { color: '#e7e7e9', radius: 160, intensity: 0.14 })`

const cmdEffectCode = `// Optional: attach @veyra-ui/effects/magnetic to the leaf action button
import '@veyra-ui/effects/magnetic.css'
import { attachMagnetic } from '@veyra-ui/effects/magnetic'

const detach = attachMagnetic(runButtonEl, { range: 16, strength: 0.16, maxOffset: 4 })`

const visaEffectCode = `// Optional: attach @veyra-ui/effects/scan-light horizontally to the card
import '@veyra-ui/effects/scan-light.css'
import { applyScanLightConfig } from '@veyra-ui/effects/scan-light'

const detach = applyScanLightConfig(cardEl, { direction: 'horizontal', durationMs: 3400 })`

</script>

<template>
  <MaterialShowcaseContainer
    v-if="asset.id === 'components.system.theme-switcher'"
    :id="asset.anchorId"
    class="component-anchor theme-comp-card"
    :data-asset-id="asset.id"
  >
    <template #heading>
      <div class="kit-item-head">
        <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
        <AssetMetaBadges :asset="asset" />
      </div>
    </template>
    <div class="fg-surface fg-surface--compact derived-switcher" role="group" :aria-label="copy('主题配色切换器示例', 'Theme palette switcher demo')">
      <span class="derived-switcher-label"><VIcon aria-hidden="true"><MagicStick /></VIcon>{{ copy('实时切换当前配色', 'Live theme palette') }}</span>
      <div class="derived-switcher-pills">
        <button
          v-for="option in THEME_PALETTES"
          :key="option"
          ref="switcherButtons"
          type="button"
          class="fg-button fg-control--compact"
          :class="palette === option ? 'fg-button--primary' : undefined"
          :aria-pressed="palette === option"
          @click="emit('update:palette', option)"
        >{{ copy(paletteNames[option][0], paletteNames[option][1]) }}</button>
      </div>
    </div>
    <p class="comp-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
    <template #spec>
      <p>{{ copy('归属「组件 / 系统」。外层使用 B 级安静平面避免双玻璃嵌套，激活项采用 V5 玻璃凸起，非激活项降级为平面按钮。', 'Classified under Components / System. Uses B-tier .fg-surface shell with V5 Glass active pill and flat inactive buttons.') }}</p>
      <AssetRelationshipsList :relations="relations" />
    </template>
    <template #code>
      <CodeBlock :tabs="[
        { label: copy('纯主题结构 (Pure Theme)', 'Pure Theme HTML'), code: switcherThemeCode },
        { label: copy('按需挂载动效 (@veyra-ui/effects)', 'Optional @veyra-ui/effects'), code: switcherEffectCode },
      ]" />
    </template>
  </MaterialShowcaseContainer>

  <MaterialShowcaseContainer
    v-else-if="asset.id === 'components.data-visualization.telemetry-gauge'"
    :id="asset.anchorId"
    class="component-anchor theme-comp-card"
    :data-asset-id="asset.id"
  >
    <template #heading>
      <div class="kit-item-head">
        <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
        <AssetMetaBadges :asset="asset" />
      </div>
    </template>
    <div class="orig-demo-stack">
      <div class="orig-controls">
        <VSwitch v-model="gaugeGlow" size="small" :active-text="copy('指针聚光开', 'Pointer Glow on')" :inactive-text="copy('静态材质', 'Static')" />
      </div>
      <FgTelemetryGauge
        ref="gaugeRef"
        :label="copy('核心负载遥测', 'Core Load Telemetry')"
        :value="gaugeValue"
        unit="%"
        :threshold="80"
      />
      <div class="orig-slider-wrap">
        <span>{{ copy('实时数值', 'Live Value') }}: {{ gaugeValue }}%</span>
        <VSlider v-model="gaugeValue" :min="0" :max="100" style="max-width: 240px" />
      </div>
    </div>
    <p class="comp-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
    <template #spec>
      <p>{{ copy('Flat Glass 纯主题数据可视化组件（零动效包内嵌依赖）：保留 V5 玻璃外壳，需要光影时从外部按需挂载 @veyra-ui/effects/pointer-glow。', 'Pure Flat Glass gauge component (zero internal effect dependency); optionally compose @veyra-ui/effects/pointer-glow externally.') }}</p>
      <AssetRelationshipsList :relations="relations" />
    </template>
    <template #code>
      <CodeBlock :tabs="[
        { label: copy('纯主题组件 (FgTelemetryGauge.vue)', 'Pure Theme (FgTelemetryGauge.vue)'), code: gaugeSource },
        { label: copy('按需挂载动效 (@veyra-ui/effects)', 'Optional @veyra-ui/effects'), code: gaugeEffectCode },
      ]" />
    </template>
  </MaterialShowcaseContainer>

  <MaterialShowcaseContainer
    v-else-if="asset.id === 'components.system.command-bar'"
    :id="asset.anchorId"
    class="component-anchor theme-comp-card"
    :data-asset-id="asset.id"
  >
    <template #heading>
      <div class="kit-item-head">
        <h4>{{ copy(asset.name.zh, asset.name.en) }}</h4>
        <AssetMetaBadges :asset="asset" />
      </div>
    </template>
    <div class="orig-demo-stack">
      <div class="orig-controls">
        <VSwitch v-model="cmdMagnetic" size="small" :active-text="copy('按钮 4px 磁吸', '4px Magnetic')" :inactive-text="copy('静态按钮', 'Static')" />
      </div>
      <FgCommandBar
        ref="cmdRef"
        :commands="sampleCommands"
        :placeholder="copy('输入指令或按 ↑/↓ + Enter…', 'Type command or use ↑/↓ + Enter…')"
        @select="item => { lastCommand = item.label }"
      />
      <small v-if="lastCommand" class="fg-text-muted">{{ copy('已触发指令：', 'Executed: ') }}<strong>{{ lastCommand }}</strong></small>
    </div>
    <p class="comp-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
    <template #spec>
      <p>{{ copy('Flat Glass 纯主题指令栏组件（零动效包内嵌依赖）：完整示范 V5 玻璃外壳 → 凹槽输入 → 安静平面列表三层协作，磁吸从外部按需挂载至叶节点按钮。', 'Pure Flat Glass command bar component with optional external @veyra-ui/effects/magnetic attachment.') }}</p>
      <AssetRelationshipsList :relations="relations" />
    </template>
    <template #code>
      <CodeBlock :tabs="[
        { label: copy('纯主题组件 (FgCommandBar.vue)', 'Pure Theme (FgCommandBar.vue)'), code: commandBarSource },
        { label: copy('按需挂载动效 (@veyra-ui/effects)', 'Optional @veyra-ui/effects'), code: cmdEffectCode },
      ]" />
    </template>
  </MaterialShowcaseContainer>

  <MaterialShowcaseContainer
    v-else-if="asset.id === 'components.business.credit-card'"
    :id="asset.anchorId"
    class="component-anchor"
    :detail-asset="asset"
    :demo-title="copy('卡面与扫描动效', 'Card surface and scan effect')"
    :data-asset-id="asset.id"
  >
    <div class="recovered-visa-stage">
      <VisaCardShowcase ref="visaRef" />
      <div class="recovered-visa-controls">
        <VSwitch v-model="cardScanEnabled" size="small" :aria-label="copy('横向激光扫描', 'Horizontal laser scan')" :active-text="copy('横向激光扫描开启', 'Horizontal scan on')" :inactive-text="copy('静态玻璃与金属', 'Static glass & metal')" />
      </div>
    </div>
    <template #spec>
      <p>{{ copy('纯主题玻璃金属卡面组件（ISO 85.6:53.98），横向激光扫描由外部 @veyra-ui/effects/scan-light 按需挂载。', 'Pure theme glass & metallic card specimen; horizontal laser scan attaches externally via @veyra-ui/effects/scan-light.') }}</p>
      <AssetRelationshipsList :relations="relations" />
    </template>
    <template #code>
      <CodeBlock :tabs="[
        { label: copy('卡面组件', 'Card component'), code: visaSource },
        { label: copy('扫描动效', 'Scan effect'), code: visaEffectCode },
      ]" />
    </template>
  </MaterialShowcaseContainer>

</template>

<style scoped>
.theme-comp-card { padding: var(--fg-space-5) 0; border-top: 1px solid var(--fg-divider); }
.comp-desc { margin: var(--fg-space-3) 0 0; color: var(--fg-text-secondary); }
.kit-item-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-2); margin-bottom: var(--fg-space-3); }
.kit-item-head h4 { margin: 0; font-size: 16px; }
.derived-switcher { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-3); padding: var(--fg-space-3) var(--fg-space-4); }
.derived-switcher-label { display: inline-flex; align-items: center; gap: var(--fg-space-2); font-size: 13px; color: var(--fg-text-secondary); }
.derived-switcher-pills { display: flex; flex-wrap: wrap; gap: var(--fg-space-2); }
.recovered-visa-stage { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--fg-space-3); justify-items: center; padding: 0; }
.orig-demo-stack { display: grid; gap: 12px; justify-items: start; }
.orig-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.orig-slider-wrap { display: flex; align-items: center; gap: 12px; width: 100%; font-size: 12.5px; color: var(--fg-text-secondary); }
</style>
