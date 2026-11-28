<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { House, Sunny, MagicStick } from '@element-plus/icons-vue'
import {
  attachThemeMagnetic,
  attachThemePointerGlow,
} from '../../../../packages/theme-flat-glass/dist/capabilities.mjs'
import '../../../../packages/theme-flat-glass/dist/capabilities.css'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import CodeBlock from './CodeBlock.vue'
import ShowcaseReferences from './ShowcaseReferences.vue'
import { THEME_PALETTES, type ThemePalette } from '../composables/useThemeCanvas'

const props = defineProps<{ palette: ThemePalette }>()
const emit = defineEmits<{ 'update:palette': [palette: ThemePalette] }>()
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en

const paletteNames: Record<ThemePalette, [string, string]> = {
  smoked: ['烟熏', 'Smoked'],
  rose: ['玫瑰', 'Rose'],
  'polar-lavender': ['极地薰衣草', 'Polar Lavender'],
}

const powerOn = ref(true)
const brightness = ref(72)
const sceneActive = ref('focus')
const syncedCount = ref(0)

const outerDeviceCard = ref<HTMLElement>()
const syncActionBtn = ref<HTMLElement>()
const switcherButtons = ref<HTMLElement[]>([])
const cleanups: Array<() => void> = []

const sceneLabel = computed(() => {
  if (!powerOn.value) return copy('设备已待机', 'Device on standby')
  return sceneActive.value === 'focus'
    ? copy(`专注照明 · 亮度 ${brightness.value}%`, `Focus lighting · ${brightness.value}%`)
    : copy(`夜间柔光 · 亮度 ${brightness.value}%`, `Night ambient · ${brightness.value}%`)
})

onMounted(() => {
  if (outerDeviceCard.value) cleanups.push(attachThemePointerGlow(outerDeviceCard.value))
  if (syncActionBtn.value) cleanups.push(attachThemeMagnetic(syncActionBtn.value))
  for (const btn of switcherButtons.value) {
    cleanups.push(attachThemeMagnetic(btn))
  }
})

onBeforeUnmount(() => {
  for (const fn of cleanups) fn()
})

const switcherCode = `<!-- Derived System Component: Theme Palette Switcher -->
<div class="fg-surface fg-surface--compact" role="group" aria-label="Theme palette">
  <button ref="magneticBtn" class="fg-button fg-button--flat fg-control--compact">Smoked</button>
</div>
// Uses attachThemeMagnetic from @veyra-ui/theme-flat-glass/capabilities`

const devicePanelCode = `<!-- Derived Business Component: Specular Device Control Panel -->
<!-- Outer: single V5 Glass + Pointer Glow; Inner: quiet .fg-surface + Element Plus controls + leaf Magnetic button -->
<section ref="outerCard" class="fg-card">
  <div class="fg-surface fg-surface--compact">
    <el-switch v-model="powerOn" />
    <el-slider v-model="brightness" :disabled="!powerOn" />
  </div>
  <button ref="actionBtn" class="fg-button fg-button--v5 fg-control--compact">Sync scene</button>
</section>`
</script>

<template>
  <section class="kit-derived" aria-labelledby="derived-title">
    <h2 id="derived-title" class="sample-group-title">{{ copy('主题发散组件（Derived Components）', 'Derived Components') }}</h2>
    <p class="kit-derived-lead">{{ copy('基于 Dark Minimal Glass 设计语言与共享能力发散产出的复合与系统组件，不修改任何已验收的原始 V5 物料，严格遵循玻璃→静默表面嵌套与单节点单光效规则。', 'System and composite components derived from Dark Minimal Glass tokens and shared capabilities without altering reconstructed V5 primitives.') }}</p>

    <MaterialShowcaseContainer id="component-theme-switcher" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h3>{{ copy('主题配色切换器', 'Theme Palette Switcher') }}</h3>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('系统功能', 'System') }}</span>
            <span class="fg-tag">{{ copy('主题发散', 'Derived') }}</span>
            <span class="fg-tag">{{ copy('共享能力', 'Shared') }}</span>
          </div>
        </div>
      </template>
      <div class="fg-surface fg-surface--compact derived-switcher" role="group" :aria-label="copy('主题配色切换器示例', 'Theme palette switcher demo')">
        <span class="derived-switcher-label"><ElIcon aria-hidden="true"><MagicStick /></ElIcon>{{ copy('实时切换当前配色', 'Live theme palette') }}</span>
        <div class="derived-switcher-pills">
          <button
            v-for="option in THEME_PALETTES"
            :key="option"
            ref="switcherButtons"
            type="button"
            class="fg-button fg-control--compact"
            :class="palette === option ? 'fg-button--v5' : 'fg-button--flat'"
            :aria-pressed="palette === option"
            @click="emit('update:palette', option)"
          >{{ copy(paletteNames[option][0], paletteNames[option][1]) }}</button>
        </div>
      </div>
      <template #spec>
        <p>{{ copy('归类于「组件 / 系统功能」。外框用 B 级静默表面承载，选中态按钮采用独立 V5 Glass，未选中态用平面按钮，并统一复用 Flat Glass 4px 磁吸能力。', 'Classified under Components / System. Quiet B-tier surface container with V5 Glass active pill and restrained 4px shared magnetic pull.') }}</p>
        <ShowcaseReferences :foundations="['colors', 'spacing', 'motion']" :materials="['surface']" :interaction-motion="['magnetic']" />
      </template>
      <template #code><CodeBlock title="ThemePaletteSwitcher" :code="switcherCode" /></template>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer id="component-device-control-panel" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h3>{{ copy('流光设备控制面板', 'Specular Device Control Panel') }}</h3>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('业务', 'Business') }}</span>
            <span class="fg-tag">{{ copy('主题发散', 'Derived') }}</span>
            <span class="fg-tag">{{ copy('共享能力', 'Shared') }}</span>
          </div>
        </div>
      </template>
      <div ref="outerDeviceCard" class="fg-card derived-device-card">
        <header class="derived-device-head">
          <div class="derived-device-id">
            <span class="fg-device-icon" aria-hidden="true"><ElIcon><House /></ElIcon></span>
            <div>
              <strong>{{ copy('客厅主灯网关', 'Living Room Lighting Hub') }}</strong>
              <small class="fg-text-muted">{{ sceneLabel }}</small>
            </div>
          </div>
          <ElSwitch v-model="powerOn" :aria-label="copy('开关电源', 'Toggle power')" />
        </header>

        <div class="fg-surface fg-surface--compact derived-device-body">
          <div class="derived-slider-row">
            <span><ElIcon aria-hidden="true"><Sunny /></ElIcon> {{ copy('亮度', 'Brightness') }}</span>
            <code>{{ brightness }}%</code>
          </div>
          <ElSlider v-model="brightness" :disabled="!powerOn" :aria-label="copy('调节亮度', 'Adjust brightness')" />
          <div class="derived-scene-row">
            <ElRadioGroup v-model="sceneActive" :disabled="!powerOn" size="small">
              <ElRadioButton value="focus">{{ copy('专注', 'Focus') }}</ElRadioButton>
              <ElRadioButton value="night">{{ copy('夜间', 'Night') }}</ElRadioButton>
            </ElRadioGroup>
          </div>
        </div>

        <footer class="derived-device-foot">
          <span class="fg-text-muted">{{ copy('已同步次数', 'Synced') }}: {{ syncedCount }}</span>
          <button
            ref="syncActionBtn"
            type="button"
            class="fg-button fg-button--v5 fg-control--compact"
            :disabled="!powerOn"
            @click="syncedCount++"
          >{{ copy('同步场景', 'Sync scene') }}</button>
        </footer>
      </div>
      <template #spec>
        <p>{{ copy('归类于「组件 / 业务」。组合验证：外层单层 V5 Glass 承载指针跟随流光（无模糊），内部降级为 B 级静默表面承载 Element Plus Switch/Slider/Radio，底部叶节点独立操作按钮启用 4px 磁吸，避免双层玻璃叠加、父子磁吸叠加与 ::after 光效冲突。', 'Classified under Components / Business. Outer V5 Glass carries Pointer Glow; inner controls sit on a quiet .fg-surface (no nested glass); leaf CTA carries 4px magnetic pull with zero pseudo-element or transform conflict.') }}</p>
        <ShowcaseReferences :foundations="['colors', 'spacing', 'motion']" :materials="['surface']" :interaction-motion="['pointer-glow', 'magnetic']" :components="['switch', 'slider', 'radio']" />
      </template>
      <template #code><CodeBlock title="SpecularDevicePanel" :code="devicePanelCode" /></template>
    </MaterialShowcaseContainer>
  </section>
</template>

<style scoped>
.kit-derived { margin-top: var(--fg-space-6); padding-top: var(--fg-space-4); border-top: 1px solid var(--fg-divider); }
.kit-derived-lead { color: var(--fg-text-secondary); margin: 0 0 var(--fg-space-4); }
.kit-derived > .material-showcase { padding: var(--fg-space-5) 0; border-top: 1px solid var(--fg-divider); }
.kit-item-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-2); margin-bottom: var(--fg-space-3); }
.kit-item-head h3 { margin: 0; font-size: 16px; }
.kit-provenance { display: flex; flex-wrap: wrap; gap: var(--fg-space-1); }
.derived-switcher { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-3); padding: var(--fg-space-3) var(--fg-space-4); }
.derived-switcher-label { display: inline-flex; align-items: center; gap: var(--fg-space-2); font-size: 13px; color: var(--fg-text-secondary); }
.derived-switcher-pills { display: flex; flex-wrap: wrap; gap: var(--fg-space-2); }
.derived-device-card { max-width: 480px; padding: var(--fg-space-5); display: grid; gap: var(--fg-space-4); }
.derived-device-head { display: flex; align-items: center; justify-content: space-between; gap: var(--fg-space-3); }
.derived-device-id { display: flex; align-items: center; gap: var(--fg-space-3); }
.derived-device-id strong { display: block; color: var(--fg-text-primary); }
.derived-device-body { padding: var(--fg-space-4); display: grid; gap: var(--fg-space-3); }
.derived-slider-row { display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: var(--fg-text-secondary); }
.derived-slider-row span { display: inline-flex; align-items: center; gap: 6px; }
.derived-device-foot { display: flex; align-items: center; justify-content: space-between; gap: var(--fg-space-3); }
</style>
