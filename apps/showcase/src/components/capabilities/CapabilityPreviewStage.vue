<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MagicStick, RefreshRight, VideoPause, VideoPlay, Pointer } from '@element-plus/icons-vue'
import {
  attachMagnetic,
  attachPointerGlow,
  attachPointerTrack,
  attachSpring,
  applyLaserGlowConfig,
  applyScanLightConfig,
  computeDampingRatio,
} from '../../../../../packages/shared-capabilities/src/index.mjs'
import '../../../../../packages/shared-capabilities/src/magnetic.css'
import '../../../../../packages/shared-capabilities/src/pointer-glow.css'
import '../../../../../packages/shared-capabilities/src/scan-light.css'
import '../../../../../packages/shared-capabilities/src/laser-glow.css'
import '../../../../../packages/shared-capabilities/src/spring.css'
import type { SharedCapabilityRecord } from '../../data/sharedCapabilities'

const props = withDefaults(defineProps<{
  capability: SharedCapabilityRecord
  params: Record<string, unknown>
  surfaceVariant?: 'flat-glass' | 'liquid-glass' | 'neutral'
  compact?: boolean
}>(), {
  surfaceVariant: 'flat-glass',
  compact: false,
})

const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const carrierLabels: Record<string, [string, string]> = {
  Button: ['按钮', 'Button'],
  Card: ['卡片', 'Card'],
  Icon: ['图标', 'Icon'],
  Container: ['容器', 'Container'],
  Navigation: ['导航', 'Navigation'],
}

const carriers = computed(() => props.capability.applicableCarriers)
const activeCarrier = ref(carriers.value[0] ?? 'Button')
const showGuides = ref(true)
const paused = ref(false)
const simulateReducedMotion = ref(false)
const triggerCount = ref(0)
const telemetry = ref<Record<string, number | string | boolean>>({})

const targetEl = ref<HTMLElement | null>(null)
let activeHandle: ((() => void) & {
  updateConfig?: (next: Record<string, unknown>) => void
  pulse?: () => void
  trigger?: () => void
  pause?: () => void
  play?: () => void
  replay?: () => void
  reset?: () => void
}) | null = null

const surfaceClass = computed(() => {
  if (props.surfaceVariant === 'liquid-glass') {
    if (activeCarrier.value === 'Button' || activeCarrier.value === 'Icon' || activeCarrier.value === 'Navigation') return 'lg-button'
    return 'lg-card'
  }
  if (activeCarrier.value === 'Button') return 'fg-button fg-button--v5 fg-control--compact'
  if (activeCarrier.value === 'Icon') return 'fg-button fg-button--v5 preview-icon-carrier'
  if (activeCarrier.value === 'Navigation') return 'fg-surface fg-surface--compact preview-nav-carrier'
  if (activeCarrier.value === 'Container') return 'fg-card preview-container-carrier'
  return 'fg-card preview-card-carrier'
})

const supportsPlayPause = computed(() =>
  props.capability.id === 'interaction-motion.lighting.scan-light' ||
  props.capability.id === 'interaction-motion.physics.spring',
)

const magneticRangeStyle = computed(() => {
  if (props.capability.id !== 'interaction-motion.physics.magnetic' || !showGuides.value) return undefined
  const pad = Math.max(0, Number(props.params.range ?? 24))
  return { padding: `${pad}px` }
})

function detachCurrent() {
  activeHandle?.()
  activeHandle = null
}

function mountCapability() {
  detachCurrent()
  const el = targetEl.value
  if (!el) return
  paused.value = false
  telemetry.value = {}
  const opts = {
    ...props.params,
    forceReducedMotion: simulateReducedMotion.value,
    onTelemetry: (data: Record<string, number | string | boolean>) => {
      telemetry.value = data
    },
  }

  switch (props.capability.id) {
    case 'interaction-motion.physics.magnetic':
      activeHandle = attachMagnetic(el, opts)
      break
    case 'interaction-motion.lighting.pointer-glow':
      activeHandle = attachPointerGlow(el, opts)
      break
    case 'interaction-motion.lighting.scan-light':
      activeHandle = applyScanLightConfig(el, opts)
      break
    case 'interaction-motion.lighting.laser-glow':
      activeHandle = applyLaserGlowConfig(el, opts)
      break
    case 'interaction-motion.physics.spring':
      activeHandle = attachSpring(el, opts)
      telemetry.value = { position: 0, velocity: 0, dampingRatio: computeDampingRatio(opts) }
      break
    case 'interaction-motion.behavior.pointer-track':
      activeHandle = attachPointerTrack(el, {
        ...opts,
        onMove: state => {
          telemetry.value = {
            x: Number(state.x.toFixed(1)),
            y: Number(state.y.toFixed(1)),
            nx: Number(state.nx.toFixed(2)),
            ny: Number(state.ny.toFixed(2)),
          }
        },
        onLeave: () => {
          telemetry.value = { x: 0, y: 0, nx: 0, ny: 0, active: false }
        },
      })
      break
  }
}

function handleTrigger() {
  triggerCount.value++
  if (!activeHandle) return
  if (activeHandle.trigger) activeHandle.trigger()
  else if (activeHandle.replay) activeHandle.replay()
  else if (activeHandle.pulse) activeHandle.pulse()
}

function togglePlayPause() {
  if (!activeHandle) return
  if (paused.value) {
    activeHandle.play?.()
    paused.value = false
  } else {
    activeHandle.pause?.()
    paused.value = true
  }
}

function handleResetMotion() {
  activeHandle?.reset?.()
  if (props.capability.id === 'interaction-motion.lighting.scan-light') {
    activeHandle?.replay?.()
    paused.value = false
  }
}

watch(() => props.capability.id, async () => {
  if (!carriers.value.includes(activeCarrier.value)) {
    activeCarrier.value = carriers.value[0] ?? 'Button'
  }
  triggerCount.value = 0
  await nextTick()
  mountCapability()
})

watch(activeCarrier, async () => {
  await nextTick()
  mountCapability()
})

watch(
  [() => props.params, simulateReducedMotion],
  () => {
    const nextOpts = { ...props.params, forceReducedMotion: simulateReducedMotion.value }
    if (activeHandle?.updateConfig) {
      activeHandle.updateConfig(nextOpts)
    } else {
      mountCapability()
    }
  },
  { deep: true },
)

onMounted(mountCapability)
onBeforeUnmount(detachCurrent)
</script>

<template>
  <div class="cap-stage" :class="[`is-${surfaceVariant}`, { 'is-compact': compact }]">
    <header class="cap-stage-bar">
      <div class="cap-carrier-tabs" role="group" :aria-label="copy('预览载体', 'Preview carrier')">
        <button
          v-for="carrier in carriers"
          :key="carrier"
          type="button"
          class="cap-pill"
          :class="{ 'is-active': activeCarrier === carrier }"
          :aria-pressed="activeCarrier === carrier"
          @click="activeCarrier = carrier"
        >
          {{ carrierLabels[carrier] ? copy(carrierLabels[carrier][0], carrierLabels[carrier][1]) : carrier }}
        </button>
      </div>

      <div class="cap-stage-actions">
        <button type="button" class="cap-action-btn" data-stage-action="trigger" @click="handleTrigger">
          <ElIcon aria-hidden="true"><RefreshRight /></ElIcon>
          {{ copy('触发 / 重播', 'Trigger / Replay') }}
        </button>
        <button v-if="supportsPlayPause" type="button" class="cap-action-btn" data-stage-action="play-pause" @click="togglePlayPause">
          <ElIcon aria-hidden="true"><component :is="paused ? VideoPlay : VideoPause" /></ElIcon>
          {{ paused ? copy('继续', 'Play') : copy('暂停', 'Pause') }}
        </button>
        <button type="button" class="cap-action-btn" :class="{ 'is-on': showGuides }" data-stage-action="guides" @click="showGuides = !showGuides">
          {{ copy('辅助可视', 'Guides') }}
        </button>
        <button type="button" class="cap-action-btn" :class="{ 'is-on': simulateReducedMotion }" data-stage-action="reduced-motion" @click="simulateReducedMotion = !simulateReducedMotion">
          {{ copy('模拟减弱动效', 'Reduced Motion') }}
        </button>
      </div>
    </header>

    <div class="cap-canvas" :class="{ 'is-reduced': simulateReducedMotion }">
      <div
        class="cap-range-halo"
        :class="{ 'show-halo': capability.id === 'interaction-motion.physics.magnetic' && showGuides }"
        :style="magneticRangeStyle"
      >
        <button
          v-if="activeCarrier === 'Button'"
          ref="targetEl"
          type="button"
          :class="surfaceClass"
          @click="handleTrigger"
        >
          <ElIcon aria-hidden="true"><MagicStick /></ElIcon>
          <span>{{ capability.name[locale === 'zh-CN' ? 'zh' : 'en'] }}</span>
        </button>

        <button
          v-else-if="activeCarrier === 'Icon'"
          ref="targetEl"
          type="button"
          :class="surfaceClass"
          :aria-label="copy('图标交互载体', 'Icon interactive carrier')"
          @click="handleTrigger"
        >
          <ElIcon :size="20" aria-hidden="true"><Pointer /></ElIcon>
        </button>

        <nav
          v-else-if="activeCarrier === 'Navigation'"
          ref="targetEl"
          :class="surfaceClass"
          :aria-label="copy('导航载体示例', 'Navigation carrier preview')"
          @click="handleTrigger"
        >
          <span class="preview-nav-item is-current">{{ copy('总览', 'Overview') }}</span>
          <span class="preview-nav-item">{{ copy('动效', 'Motion') }}</span>
          <span class="preview-nav-item">{{ copy('参数', 'Params') }}</span>
        </nav>

        <div
          v-else-if="activeCarrier === 'Container'"
          ref="targetEl"
          tabindex="0"
          :class="surfaceClass"
          @click="handleTrigger"
        >
          <div class="preview-box-head">
            <span class="fg-tag">{{ copy('交互容器', 'Container') }}</span>
            <small>{{ copy('移动指针或点击触发', 'Move pointer or click') }}</small>
          </div>
          <div class="fg-surface fg-surface--compact preview-nested-strip">
            <span>{{ copy('内层静默内容区', 'Nested quiet surface') }}</span>
          </div>
        </div>

        <article
          v-else
          ref="targetEl"
          tabindex="0"
          :class="surfaceClass"
          @click="handleTrigger"
        >
          <strong>{{ capability.name[locale === 'zh-CN' ? 'zh' : 'en'] }}</strong>
          <p>{{ copy('将指针移入或点击载体，实时观察当前参数下的物理与光影表现。', 'Hover, move pointer or click this carrier to inspect live behavior under current params.') }}</p>
        </article>
      </div>
    </div>

    <footer v-if="showGuides" class="cap-telemetry">
      <span>{{ copy('触发次数', 'Triggers') }}: <strong data-telemetry-triggers>{{ triggerCount }}</strong></span>
      <template v-if="capability.id === 'interaction-motion.physics.magnetic'">
        <span>range: <code>{{ params.range }}px</code></span>
        <span>offset: <code>{{ Number(telemetry.x ?? 0).toFixed(1) }}px, {{ Number(telemetry.y ?? 0).toFixed(1) }}px</code></span>
      </template>
      <template v-else-if="capability.id === 'interaction-motion.lighting.pointer-glow'">
        <span>pointer: <code>{{ Number(telemetry.x ?? 0).toFixed(0) }}, {{ Number(telemetry.y ?? 0).toFixed(0) }}</code></span>
        <span>blend: <code>{{ params.blendMode }}</code> · r=<code>{{ params.radius }}px</code></span>
      </template>
      <template v-else-if="capability.id === 'interaction-motion.physics.spring'">
        <span>x: <code>{{ Number(telemetry.position ?? 0).toFixed(1) }}px</code></span>
        <span>ζ (dampingRatio): <code>{{ telemetry.dampingRatio ?? '—' }}</code></span>
        <button type="button" class="cap-mini-reset" @click="handleResetMotion">{{ copy('归位', 'Reset') }}</button>
      </template>
      <template v-else-if="capability.id === 'interaction-motion.behavior.pointer-track'">
        <span>nx/ny: <code>{{ telemetry.nx ?? 0 }}, {{ telemetry.ny ?? 0 }}</code></span>
      </template>
      <template v-else>
        <span>state: <code>{{ paused ? 'paused' : (simulateReducedMotion ? 'reduced-motion' : 'active') }}</code></span>
      </template>
    </footer>
  </div>
</template>

<style scoped>
.cap-stage {
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.1));
  border-radius: var(--fg-radius-standard, 16px);
  background: var(--fg-surface-deep, #1d1d22);
  overflow: hidden;
  display: grid;
}
.cap-stage.is-liquid-glass {
  background: radial-gradient(circle at 20% 10%, rgba(72, 168, 255, 0.18), transparent 55%), #0c1628;
  border-color: rgba(148, 198, 240, 0.22);
}
.cap-stage-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.08));
}
.cap-carrier-tabs,
.cap-stage-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.cap-pill,
.cap-action-btn,
.cap-mini-reset {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.12));
  background: transparent;
  color: var(--fg-text-secondary, #9999a2);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
}
.cap-pill.is-active,
.cap-action-btn.is-on {
  color: var(--fg-text-primary, #e7e7e9);
  border-color: var(--fg-accent-primary, #f56a1c);
  background: var(--fg-accent-soft, rgba(245, 106, 28, 0.12));
}
.cap-action-btn:hover,
.cap-pill:hover {
  color: var(--fg-text-primary, #e7e7e9);
  border-color: var(--fg-border-strong, rgba(255, 255, 255, 0.24));
}
.cap-canvas {
  min-height: 240px;
  padding: 36px 24px;
  display: grid;
  place-items: center;
  position: relative;
}
.cap-stage.is-compact .cap-canvas {
  min-height: 180px;
  padding: 24px 18px;
}
.cap-range-halo {
  display: inline-grid;
  place-items: center;
  border-radius: 28px;
  transition: padding 150ms ease;
}
.cap-range-halo.show-halo {
  border: 1px dashed rgba(245, 106, 28, 0.45);
  background: rgba(245, 106, 28, 0.04);
}
.preview-card-carrier,
.preview-container-carrier {
  width: min(360px, 100%);
  padding: 22px;
  cursor: pointer;
  text-align: start;
}
.preview-card-carrier strong {
  display: block;
  margin-bottom: 6px;
  color: var(--fg-text-primary, #e7e7e9);
}
.preview-card-carrier p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--fg-text-secondary, #9999a2);
}
.preview-box-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  color: var(--fg-text-secondary, #9999a2);
}
.preview-nested-strip {
  padding: 12px 14px;
  font-size: 13px;
  color: var(--fg-text-primary, #e7e7e9);
}
.preview-icon-carrier {
  width: 52px;
  height: 52px;
  padding: 0;
  border-radius: 999px;
}
.preview-nav-carrier {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.preview-nav-item {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--fg-text-secondary, #9999a2);
}
.preview-nav-item.is-current {
  background: var(--fg-accent-soft, rgba(245, 106, 28, 0.14));
  color: var(--fg-text-primary, #e7e7e9);
}
.cap-telemetry {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 10px 14px;
  border-top: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.08));
  font-size: 12px;
  color: var(--fg-text-secondary, #9999a2);
}
.cap-telemetry code {
  color: var(--fg-text-primary, #e7e7e9);
  font-family: 'DM Mono', monospace;
}
.cap-canvas.is-reduced :deep([data-veyra-scan])::after,
.cap-canvas.is-reduced :deep([data-veyra-laser])::after {
  animation: none !important;
  opacity: 0 !important;
}
</style>
