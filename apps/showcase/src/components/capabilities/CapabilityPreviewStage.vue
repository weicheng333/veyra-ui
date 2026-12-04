<script setup lang="ts">
import '../../styles/flat-glass-theme'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MagicStick, RefreshRight, VideoPause, VideoPlay, Pointer, Rank } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import {
  attachDragSort,
  attachEdgeSnapDrag,
  attachFlipTransition,
  attachGooIndicator,
  attachLiquidRefraction,
  attachLumenRim,
  attachMagnetic,
  attachMarquee,
  attachParticleBurst,
  attachParticleField,
  attachPointerGlow,
  attachPointerTrack,
  attachPressRipple,
  attachScrollReveal,
  attachShelfScroll,
  attachSpring,
  attachStaggerMotion,
  attachTextScramble,
  attachTilt3D,
  applyBorderBeamConfig,
  applyLaserGlowConfig,
  applyScanLightConfig,
  computeDampingRatio,
} from '@veyra-ui/effects'
import '@veyra-ui/effects/css'
import type { SharedCapabilityRecord } from '../../data/sharedCapabilities'

export type StageStyleId =
  | 'soft-relief-light'
  | 'soft-relief-dark'
  | 'flat-glass-smoked'
  | 'flat-glass-rose'
  | 'flat-glass-lavender'

const props = withDefaults(defineProps<{
  capability: SharedCapabilityRecord
  params: Record<string, unknown>
  stageStyle?: StageStyleId
  compact?: boolean
  spacious?: boolean
  carrier?: string
  hideCarrierTabs?: boolean
}>(), {
  stageStyle: 'soft-relief-light',
  compact: false,
  spacious: false,
  carrier: undefined,
  hideCarrierTabs: false,
})

const emit = defineEmits<{
  'update:carrier': [carrier: string]
}>()

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const carrierLabels: Record<string, [string, string]> = {
  Background: ['背景画布', 'Background'],
  Button: ['按钮', 'Button'],
  Card: ['卡片', 'Card'],
  Icon: ['图标', 'Icon'],
  Navigation: ['导航', 'Navigation'],
  List: ['列表', 'List'],
  ScrollBox: ['滚动容器', 'Scroll Box'],
  Text: ['文字', 'Text'],
}

const carriers = computed(() => props.capability.applicableCarriers)
const hasMultipleCarriers = computed(() => !props.hideCarrierTabs && carriers.value.length > 1)
const activeCarrier = ref(props.carrier && carriers.value.includes(props.carrier) ? props.carrier : (carriers.value[0] ?? 'Button'))

watch(() => props.carrier, next => {
  if (next && carriers.value.includes(next) && next !== activeCarrier.value) {
    activeCarrier.value = next
  }
})

function selectCarrier(carrier: string) {
  activeCarrier.value = carrier
  emit('update:carrier', carrier)
}

const showGuides = ref(true)
const paused = ref(false)
const triggerCount = ref(0)
const telemetry = ref<Record<string, number | string | boolean>>({})
const navIndex = ref(0)
const navItems = computed(() => [copy('总览', 'Overview'), copy('动效', 'Motion'), copy('参数', 'Params')])

const canvasEl = ref<HTMLElement | null>(null)
const targetEl = ref<HTMLElement | null>(null)
let initialPluckTimer: number | undefined
let activeHandle: ((() => void) & {
  updateConfig?: (next: Record<string, unknown>) => void
  pulse?: () => void
  trigger?: () => void
  pause?: () => void
  play?: () => void
  replay?: () => void
  reset?: () => void
}) | null = null

const isBackground = computed(() => props.capability.subcategoryId === 'background-effects')
const isSoftRelief = computed(() => props.stageStyle.startsWith('soft-relief'))
const isFlatGlass = computed(() => props.stageStyle.startsWith('flat-glass'))
const softReliefThemeAttr = computed(() => (props.stageStyle === 'soft-relief-dark' ? 'dark' : 'light'))
const flatGlassPaletteAttr = computed(() => {
  if (props.stageStyle === 'flat-glass-rose') return 'rose'
  if (props.stageStyle === 'flat-glass-lavender') return 'polar-lavender'
  return 'smoked'
})

const isListCarrier = computed(() =>
  activeCarrier.value === 'List' ||
  props.capability.id === 'interaction-motion.pattern.drag-sort' ||
  props.capability.id === 'interaction-motion.transition.flip-transition',
)

const isScrollCarrier = computed(() =>
  activeCarrier.value === 'ScrollBox' ||
  props.capability.id === 'interaction-motion.scroll.scroll-reveal',
)

const isSpring = computed(() => props.capability.id === 'interaction-motion.physics.spring')
const isMarquee = computed(() => props.capability.id === 'interaction-motion.basic.marquee')
const isShelfScroll = computed(() => props.capability.id === 'interaction-motion.behavior.shelf-scroll')
const isDragSandbox = computed(() => props.capability.id === 'interaction-motion.behavior.edge-snap-drag')

const tileSurfaceClass = computed(() => {
  if (isFlatGlass.value) return 'fg-card'
  return 'mg-soft-raised'
})

const surfaceClass = computed(() => {
  if (isFlatGlass.value) {
    if (activeCarrier.value === 'Button') return 'fg-button fg-control--compact'
    if (activeCarrier.value === 'Icon') return 'fg-button preview-icon-carrier'
    if (activeCarrier.value === 'Navigation') return 'fg-surface fg-surface--compact preview-nav-carrier'
    if (activeCarrier.value === 'Text') return 'fg-card preview-text-carrier'
    return 'fg-card preview-card-carrier'
  }
  if (activeCarrier.value === 'Button') return 'button preview-mg-btn'
  if (activeCarrier.value === 'Icon') return 'icon-button preview-icon-carrier'
  if (activeCarrier.value === 'Navigation') return 'billing-toggle preview-nav-carrier'
  if (activeCarrier.value === 'Text') return 'mg-soft-raised preview-text-carrier'
  return 'mg-soft-raised preview-card-carrier'
})

const supportsPlayPause = computed(() =>
  [
    'interaction-motion.lighting.scan-light',
    'interaction-motion.lighting.border-beam',
    'interaction-motion.physics.spring',
    'interaction-motion.basic.stagger-motion',
    'interaction-motion.text.text-scramble',
    'interaction-motion.material.liquid-refraction',
    'interaction-motion.particle.particle-burst',
    'interaction-motion.basic.marquee',
    'interaction-motion.particle.particle-field',
  ].includes(props.capability.id),
)

const supportsReset = computed(() =>
  [
    'interaction-motion.physics.spring',
    'interaction-motion.behavior.edge-snap-drag',
    'interaction-motion.behavior.shelf-scroll',
    'interaction-motion.pattern.drag-sort',
    'interaction-motion.transition.flip-transition',
    'interaction-motion.scroll.scroll-reveal',
    'interaction-motion.particle.particle-burst',
    'interaction-motion.spatial.tilt-3d',
  ].includes(props.capability.id),
)

const magneticRangeStyle = computed(() => {
  if (props.capability.id !== 'interaction-motion.physics.magnetic' || !showGuides.value) return undefined
  const pad = Math.max(0, Number(props.params.range ?? 24))
  return { padding: `${pad}px` }
})

const springDampingRatio = computed(() => computeDampingRatio(props.params))

const telemetrySummary = computed(() =>
  Object.entries(telemetry.value)
    .slice(0, 4)
    .map(([k, v]) => ({ key: k, value: String(v) })),
)

function detachCurrent() {
  if (initialPluckTimer !== undefined) {
    window.clearTimeout(initialPluckTimer)
    initialPluckTimer = undefined
  }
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
    onTelemetry: (data: Record<string, number | string | boolean>) => {
      telemetry.value = data
    },
  }

  switch (props.capability.id) {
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
    case 'interaction-motion.behavior.edge-snap-drag':
      activeHandle = attachEdgeSnapDrag(el, opts)
      break
    case 'interaction-motion.pattern.drag-sort':
      activeHandle = attachDragSort(el, opts)
      break
    case 'interaction-motion.basic.stagger-motion':
      activeHandle = attachStaggerMotion(el, opts)
      break
    case 'interaction-motion.micro.goo-indicator':
      activeHandle = attachGooIndicator(el, {
        ...opts,
        draggable: props.params.draggable !== false,
        onSelect: item => selectNavItem(Number(item.dataset.rubberItem)),
      })
      break
    case 'interaction-motion.micro.press-ripple':
      activeHandle = attachPressRipple(el, opts)
      break
    case 'interaction-motion.physics.magnetic':
      activeHandle = attachMagnetic(el, opts)
      break
    case 'interaction-motion.physics.spring':
      activeHandle = attachSpring(el, opts)
      telemetry.value = { position: 0, velocity: 0, dampingRatio: computeDampingRatio(opts) }
      if (typeof window !== 'undefined') {
        initialPluckTimer = window.setTimeout(() => {
          activeHandle?.trigger?.()
        }, 160)
      }
      break
    case 'interaction-motion.transition.flip-transition':
      activeHandle = attachFlipTransition(el, opts)
      break
    case 'interaction-motion.scroll.scroll-reveal':
      activeHandle = attachScrollReveal(el, opts)
      break
    case 'interaction-motion.text.text-scramble':
      activeHandle = attachTextScramble(el, opts)
      break
    case 'interaction-motion.lighting.pointer-glow':
      activeHandle = attachPointerGlow(el, opts)
      break
    case 'interaction-motion.lighting.lumen-rim':
      activeHandle = attachLumenRim(el, {
        ...opts,
        trackContainer: canvasEl.value ?? undefined,
      })
      break
    case 'interaction-motion.lighting.border-beam':
      activeHandle = applyBorderBeamConfig(el, opts)
      break
    case 'interaction-motion.lighting.scan-light':
      activeHandle = applyScanLightConfig(el, opts)
      break
    case 'interaction-motion.lighting.laser-glow':
      activeHandle = applyLaserGlowConfig(el, opts)
      break
    case 'interaction-motion.material.liquid-refraction':
      activeHandle = attachLiquidRefraction(el, opts)
      break
    case 'interaction-motion.particle.particle-field':
      activeHandle = attachParticleField(el, { ...opts, particleCount: Number(props.params.particleCount ?? 200), lightMode: props.stageStyle === 'soft-relief-light' })
      break
    case 'interaction-motion.particle.particle-burst':
      activeHandle = attachParticleBurst(el, opts)
      break
    case 'interaction-motion.spatial.tilt-3d':
      activeHandle = attachTilt3D(el, opts)
      break
    case 'interaction-motion.basic.marquee':
      activeHandle = attachMarquee(el, opts)
      break
    case 'interaction-motion.behavior.shelf-scroll':
      activeHandle = attachShelfScroll(el, opts)
      break
  }
}

function selectNavItem(index: number) {
  navIndex.value = index
}

function onSegmentKey(event: KeyboardEvent, index: number) {
  if (props.capability.id !== 'interaction-motion.micro.goo-indicator') return
  const last = navItems.value.length - 1
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? last
    : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? (index + last) % (last + 1)
    : event.key === 'ArrowRight' || event.key === 'ArrowDown' ? (index + 1) % (last + 1) : null
  if (next === null) return
  event.preventDefault()
  selectNavItem(next)
  targetEl.value?.querySelector<HTMLElement>(`[data-rubber-item="${next}"]`)?.focus({ preventScroll: true })
}

function onNavClick() {
  if (props.capability.id !== 'interaction-motion.micro.goo-indicator') handleTrigger()
}

function handleTrigger() {
  triggerCount.value++
  if (props.capability.id === 'interaction-motion.micro.goo-indicator') {
    navIndex.value = (navIndex.value + 1) % navItems.value.length
    return
  }
  if (!activeHandle) return
  if (activeHandle.trigger) activeHandle.trigger()
  else if (activeHandle.replay) activeHandle.replay()
  else if (activeHandle.pulse) activeHandle.pulse()
}

function togglePlayPause() {
  if (!activeHandle) return
  if (isBackground.value) {
    paused.value = !paused.value
    activeHandle.updateConfig?.({ paused: paused.value })
    return
  }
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
  if (props.capability.id === 'interaction-motion.lighting.scan-light' || props.capability.id === 'interaction-motion.lighting.border-beam') {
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
  () => props.params,
  () => {
    if (activeHandle?.updateConfig) {
      activeHandle.updateConfig({ ...props.params })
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
  <div
    class="cap-stage"
    data-lk-off
    :data-theme="isSoftRelief ? softReliefThemeAttr : isFlatGlass ? flatGlassPaletteAttr : undefined"
    :class="[
      isSoftRelief ? 'veyra-soft-relief is-soft-relief' : '',
      isFlatGlass ? 'veyra-flat-glass is-flat-glass' : '',
      { 'is-compact': compact, 'is-spacious': spacious },
    ]"
  >
    <header class="cap-stage-bar">
      <!-- Embedded Carrier HUD: shown ONLY when capability supports 2+ genuinely distinct carriers -->
      <div v-if="hasMultipleCarriers" class="cap-carrier-tabs" role="group" :aria-label="copy('预览载体', 'Preview carrier')">
        <button
          v-for="item in carriers"
          :key="item"
          type="button"
          class="cap-pill"
          :class="{ 'is-active': activeCarrier === item }"
          :aria-pressed="activeCarrier === item"
          @click="selectCarrier(item)"
        >
          {{ carrierLabels[item] ? copy(carrierLabels[item][0], carrierLabels[item][1]) : item }}
        </button>
      </div>
      <div v-if="$slots['bar-label'] || !hasMultipleCarriers" class="cap-stage-slot-label">
        <slot name="bar-label">
          <span class="cap-single-badge">{{ capability.subcategory[lang] }}</span>
        </slot>
      </div>

      <div class="cap-stage-actions">
        <button v-if="!isBackground" type="button" class="cap-action-btn" data-stage-action="trigger" @click="handleTrigger">
          <VIcon aria-hidden="true"><RefreshRight /></VIcon>
          {{ copy('拨动 / 触发', 'Pluck / Trigger') }}
        </button>
        <button v-if="supportsPlayPause" type="button" class="cap-action-btn" data-stage-action="play-pause" @click="togglePlayPause">
          <VIcon aria-hidden="true"><component :is="paused ? VideoPlay : VideoPause" /></VIcon>
          {{ paused ? copy('继续', 'Play') : copy('暂停', 'Pause') }}
        </button>
        <button v-if="supportsReset" type="button" class="cap-action-btn" data-stage-action="reset-motion" @click="handleResetMotion">
          {{ copy('复位', 'Reset') }}
        </button>
        <button v-if="!isBackground" type="button" class="cap-action-btn" :class="{ 'is-on': showGuides }" data-stage-action="guides" @click="showGuides = !showGuides">
          {{ copy('物理读数', 'Telemetry') }}
        </button>
      </div>
    </header>

    <div ref="canvasEl" class="cap-canvas" :class="{ 'is-drag-sandbox': isDragSandbox }">
      <!-- Interactive Harmonic Spring Pluck Rail -->
      <div v-if="isBackground" ref="targetEl" class="preview-background-frame"
        role="img" :aria-label="copy('背景特效预览画布', 'Background effect preview frame')" />
      <div v-else-if="isSpring" class="preview-spring-arena" data-spring-demo>
        <div class="preview-spring-track">
          <span class="preview-spring-center" aria-hidden="true"></span>
          <div
            ref="targetEl"
            tabindex="0"
            role="button"
            data-spring-target
            class="preview-spring-puck"
            :class="tileSurfaceClass"
          >
            <span class="preview-spring-badge">ζ = {{ springDampingRatio }}</span>
            <strong>{{ copy('按住左右拉扯松手 · 或点击弹射', 'Drag & release · or click to pluck') }}</strong>
            <small>{{ copy('真实二阶欠阻尼谐振过冲与弹性余震', 'Live 2nd-order underdamped overshoot & ringing') }}</small>
          </div>
        </div>
      </div>

      <!-- Drag & Edge Snap Sandbox -->
      <div v-else-if="isDragSandbox" class="preview-drag-arena" :class="{ 'show-guides': showGuides }">
        <button
          v-if="activeCarrier === 'Button'"
          ref="targetEl"
          type="button"
          :class="surfaceClass"
        >
          <VIcon aria-hidden="true"><Rank /></VIcon>
          <span>{{ copy('拖动我并贴近边缘松手', 'Drag & release near edge') }}</span>
        </button>
        <button
          v-else-if="activeCarrier === 'Icon'"
          ref="targetEl"
          type="button"
          :class="surfaceClass"
          :aria-label="copy('可拖拽悬浮球', 'Draggable floating orb')"
        >
          <VIcon :size="20" aria-hidden="true"><Rank /></VIcon>
        </button>
        <article v-else ref="targetEl" :class="surfaceClass" class="preview-drag-card">
          <strong>{{ copy('可停靠悬浮卡片', 'Dockable Floating Card') }}</strong>
          <p>{{ copy('按住拖向四周边界后松手，体验吸附阈值与缓动贴边。', 'Drag toward any arena wall and release to snap.') }}</p>
        </article>
      </div>

      <!-- List Carriers: Drag Sort, Stagger Motion, FLIP Transition -->
      <div
        v-else-if="isListCarrier && capability.id === 'interaction-motion.pattern.drag-sort'"
        ref="targetEl"
        class="preview-list-host"
      >
        <div v-for="(label, idx) in [copy('01 · 光影材质管线', '01 · Lighting & Material Pipeline'), copy('02 · 共享能力注册表', '02 · Shared Capability Registry'), copy('03 · 参数 Schema 表单', '03 · Parameter Schema Form'), copy('04 · 按需 Tree-shaking 构建', '04 · On-demand Tree-shaking Build')]" :key="label" :data-veyra-sort-item="String(idx + 1)" :class="tileSurfaceClass" class="preview-sort-row">
          <VIcon aria-hidden="true"><Rank /></VIcon>
          <span>{{ label }}</span>
          <small>{{ copy('拖拽或 ↑/↓ 排序', 'Drag or ↑/↓') }}</small>
        </div>
      </div>

      <div
        v-else-if="isListCarrier && capability.id === 'interaction-motion.transition.flip-transition'"
        ref="targetEl"
        class="preview-flip-host"
        @click="handleTrigger"
      >
        <div v-for="n in 4" :key="n" data-veyra-flip-item :class="tileSurfaceClass" class="preview-flip-tile">
          <span class="preview-kicker-tag">TILE 0{{ n }}</span>
          <strong>{{ copy(`布局模块 0${n}`, `Layout Block 0${n}`) }}</strong>
        </div>
      </div>

      <div
        v-else-if="isListCarrier"
        ref="targetEl"
        class="preview-stagger-host"
        @click="handleTrigger"
      >
        <div v-for="n in 4" :key="n" data-veyra-motion-item :class="tileSurfaceClass" class="preview-stagger-tile">
          <span class="preview-kicker-tag">0{{ n }}</span>
          <strong>{{ copy(`交错子项 ${n}`, `Stagger Item ${n}`) }}</strong>
        </div>
      </div>

      <!-- Continuous Marquee Stage -->
      <div v-else-if="isMarquee" class="preview-marquee-wrap">
        <div ref="targetEl" class="preview-marquee-host">
          <div data-veyra-marquee-track>
            <div v-for="n in 8" :key="'m-' + n" :class="tileSurfaceClass" class="preview-marquee-pill">
              <span class="preview-kicker-tag">0{{ ((n - 1) % 4) + 1 }}</span>
              <strong>{{ [copy('轮廓流光', 'Lumen Rim'), copy('阻尼弹簧', 'Harmonic Spring'), copy('平面玻璃', 'Flat Glass'), copy('微浮雕', 'Soft Relief')][(n - 1) % 4] }}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Horizontal Snap-Step Shelf Scroll Stage -->
      <div v-else-if="isShelfScroll" class="preview-shelf-wrap">
        <div ref="targetEl" class="preview-shelf-track">
          <article v-for="n in 6" :key="'s-' + n" :class="tileSurfaceClass" class="preview-shelf-card">
            <span class="preview-kicker-tag">PACK 0{{ n }}</span>
            <strong>{{ copy(`横向货架卡片 0${n}`, `Shelf Card 0${n}`) }}</strong>
            <small>{{ copy('滚轮或点击「拨动 / 触发」步进翻页', 'Wheel or click Trigger to step') }}</small>
          </article>
        </div>
      </div>

      <!-- ScrollBox Carrier: Scroll Reveal & Parallax -->
      <div
        v-else-if="isScrollCarrier"
        ref="targetEl"
        class="preview-scroll-box"
        tabindex="0"
        :aria-label="copy('滚动驱动预览容器', 'Scroll-driven preview box')"
      >
        <div class="preview-scroll-inner">
          <article v-for="n in 5" :key="n" data-veyra-scroll-item :class="tileSurfaceClass" class="preview-scroll-card">
            <span class="preview-kicker-tag">LAYER 0{{ n }}</span>
            <strong>{{ copy(`视差滚动层级 ${n}`, `Parallax Layer ${n}`) }}</strong>
            <p>{{ copy('向下滚动容器或点击「拨动 / 触发」观察平滑视差与渐进揭示。', 'Scroll this container or click Trigger to inspect parallax & reveal.') }}</p>
          </article>
        </div>
      </div>

      <!-- Standard Distinct Carriers: Button / Icon / Navigation / Text / Card -->
      <div
        v-else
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
          <VIcon aria-hidden="true"><MagicStick /></VIcon>
          <span>{{ capability.name[lang] }}</span>
        </button>

        <button
          v-else-if="activeCarrier === 'Icon'"
          ref="targetEl"
          type="button"
          :class="surfaceClass"
          :aria-label="copy('图标交互载体', 'Icon interactive carrier')"
          @click="handleTrigger"
        >
          <VIcon :size="20" aria-hidden="true"><Pointer /></VIcon>
        </button>

        <nav
          v-else-if="activeCarrier === 'Navigation'"
          ref="targetEl"
          :class="surfaceClass"
          :aria-label="copy('导航载体示例', 'Navigation carrier preview')"
          @click="onNavClick"
        >
          <button
            v-for="(label, index) in navItems"
            :key="label"
            type="button"
            class="preview-nav-item"
            :class="{ 'is-current': navIndex === index }"
            :aria-pressed="navIndex === index"
            :data-rubber-item="index"
            @click.stop="selectNavItem(index)"
            @keydown="onSegmentKey($event, index)"
          >{{ label }}</button>
        </nav>

        <div
          v-else-if="activeCarrier === 'Text'"
          :class="surfaceClass"
          @click="handleTrigger"
        >
          <span class="preview-kicker-tag">{{ copy('文字动力学载体', 'Kinetic Text') }}</span>
          <strong ref="targetEl" class="preview-kinetic-headline" data-veyra-text-source="VEYRA MOTION ENGINE 2026">
            VEYRA MOTION ENGINE 2026
          </strong>
          <small>{{ copy('点击载体或切换模式即时重播', 'Click carrier or switch mode to replay') }}</small>
        </div>

        <article
          v-else
          ref="targetEl"
          tabindex="0"
          :class="surfaceClass"
          @click="handleTrigger"
        >
          <span class="preview-kicker-tag" data-veyra-depth>CARD CARRIER</span>
          <strong data-veyra-depth>{{ capability.name[lang] }}</strong>
          <p data-veyra-depth>{{ copy('沿圆角轮廓滑动指针或点击卡片，体验大面积光晕漫射、景深或涟漪反馈。', 'Glide around corners or click this card to experience surface lighting, depth, or ripple response.') }}</p>
        </article>
      </div>
    </div>

    <footer v-if="showGuides && !isBackground" class="cap-telemetry">
      <span>{{ copy('触发次数', 'Triggers') }}: <strong data-telemetry-triggers>{{ triggerCount }}</strong></span>
      <template v-if="telemetrySummary.length">
        <span v-for="item in telemetrySummary" :key="item.key">
          {{ item.key }}: <code>{{ item.value }}</code>
        </span>
      </template>
      <template v-else>
        <span>state: <code>{{ paused ? 'paused' : 'ready' }}</code></span>
      </template>
    </footer>
  </div>
</template>

<style scoped>
.cap-stage {
  --stage-bg: var(--lk-well, #18181c);
  --stage-fg: var(--fg, #e7e7e9);
  --stage-muted: var(--muted, #9999a2);
  --stage-line: var(--line, rgba(255, 255, 255, 0.1));
  --stage-accent: rgb(var(--glow, 255 158 18));
  border-radius: 20px;
  background: var(--stage-bg);
  color: var(--stage-fg);
  border: 1px solid var(--stage-line);
  overflow: hidden;
  display: grid;
}

.cap-stage.is-soft-relief {
  border: 0;
  background: var(--lk-well);
  box-shadow:
    inset 0 3.5px 8px rgb(0 0 0 / calc(0.9 * var(--q, 0))),
    inset 0 0 0 1px rgb(0 0 0 / calc(0.6 * var(--q, 0))),
    0 1.5px 0 rgb(255 255 255 / calc(0.08 * var(--q, 0))),
    inset 0 2px 5px rgb(80 68 55 / calc(0.2 * var(--p, 1))),
    inset 0 -2px 3px rgb(255 255 255 / calc(0.95 * var(--p, 1))),
    0 0 0 1px rgb(255 255 255 / calc(0.4 * var(--p, 1)));
}

.cap-stage.is-soft-relief::before {
  display: none;
}

.cap-stage.is-flat-glass {
  --stage-bg: var(--fg-surface-deep, #19191d);
  --stage-fg: var(--fg-text-primary, #e7e7e9);
  --stage-muted: var(--fg-text-secondary, #9999a2);
  --stage-line: var(--fg-divider, rgba(255, 255, 255, 0.1));
  --stage-accent: var(--fg-accent-primary, #f56a1c);
  border-radius: 18px;
}

.cap-stage-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 16px;
  border-bottom: 1px solid var(--stage-line);
}

.cap-carrier-tabs,
.cap-stage-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.cap-single-badge {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--stage-muted);
  padding: 4px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--stage-fg) 6%, transparent);
}

.cap-pill,
.cap-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 10px;
  border: 1px solid var(--stage-line);
  background: transparent;
  color: var(--stage-muted);
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;
  transition: color 150ms ease, background 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
}

.cap-stage.is-soft-relief .cap-pill,
.cap-stage.is-soft-relief .cap-action-btn {
  border: 0;
  background: color-mix(in srgb, var(--fg) 5%, transparent);
}

.cap-pill:hover,
.cap-action-btn:hover {
  color: var(--stage-fg);
  background: color-mix(in srgb, var(--stage-fg) 8%, transparent);
}

.cap-pill.is-active,
.cap-action-btn.is-on {
  color: var(--stage-fg);
  border-color: var(--stage-accent);
  background: color-mix(in srgb, var(--stage-accent) 16%, transparent);
}

.cap-stage.is-soft-relief .cap-pill.is-active,
.cap-stage.is-soft-relief .cap-action-btn.is-on {
  background: var(--lk-raised);
  box-shadow:
    inset 0 1.5px 0 rgb(255 255 255 / calc(0.14 * var(--q, 0) + 0.95 * var(--p, 1))),
    0 3px 8px rgb(0 0 0 / calc(0.35 * var(--q, 0) + 0.12 * var(--p, 1))),
    inset 0 -2px 0 rgb(var(--glow, 255 158 18) / 0.75);
}

.cap-canvas {
  min-height: 224px;
  padding: 36px 28px;
  display: grid;
  place-items: center;
  position: relative;
}

.cap-stage.is-spacious .cap-canvas {
  min-height: 292px;
  padding: 46px 32px;
}

.cap-stage.is-compact .cap-canvas {
  min-height: 196px;
  padding: 28px 22px;
}

.cap-canvas.is-drag-sandbox {
  padding: 0;
}

.preview-mg-btn {
  min-height: 44px;
  padding: 0 22px;
  font-size: 14px;
  font-weight: 600;
}

.preview-icon-carrier {
  width: 46px;
  height: 46px;
  min-width: 46px;
  padding: 0;
  border-radius: 14px;
  display: inline-grid;
  place-items: center;
}

.preview-card-carrier {
  position: relative;
  width: min(360px, 100%);
  padding: 20px 22px;
  display: grid;
  gap: 8px;
  cursor: pointer;
}

.preview-card-carrier strong {
  font-size: 16px;
  color: var(--stage-fg);
}

.preview-card-carrier p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--stage-muted);
}

.preview-nav-carrier {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px;
  border-radius: 999px;
}

.preview-nav-item {
  border: 0;
  background: transparent;
  touch-action: pan-y;
  padding: 7px 16px;
  border-radius: 999px;
  font-size: 13px;
  color: var(--stage-muted);
  cursor: pointer;
  user-select: none;
}

.preview-nav-carrier[data-rubber-held] .preview-nav-item { cursor: grabbing; }

.preview-nav-item.is-current {
  color: var(--stage-fg);
  font-weight: 600;
}

.preview-text-carrier {
  padding: 22px 28px;
  display: grid;
  gap: 8px;
  text-align: center;
  cursor: pointer;
}

.preview-kinetic-headline {
  font-family: 'DM Mono', monospace;
  font-size: clamp(18px, 2.4vw, 24px);
  letter-spacing: 0.04em;
  color: var(--stage-fg);
}

.preview-text-carrier small {
  font-size: 12px;
  color: var(--stage-muted);
}

.preview-kicker-tag {
  font-family: 'DM Mono', monospace;
  font-size: 10.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--stage-accent);
}

.cap-range-halo {
  border-radius: 22px;
  transition: padding 160ms ease;
}

.cap-range-halo.show-halo {
  border: 1px dashed color-mix(in srgb, var(--stage-accent) 45%, transparent);
  background: color-mix(in srgb, var(--stage-accent) 4%, transparent);
}

/* Spring Pluck Arena */
.preview-spring-arena {
  width: 100%;
  max-width: 520px;
  padding: 12px 0;
}

.preview-spring-track {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 120px;
}

.preview-spring-track::before {
  content: "";
  position: absolute;
  left: 8%;
  right: 8%;
  top: 50%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--stage-line) 20%, var(--stage-line) 80%, transparent);
}

.preview-spring-center {
  position: absolute;
  top: 14px;
  bottom: 14px;
  left: 50%;
  width: 1px;
  border-left: 1px dashed color-mix(in srgb, var(--stage-accent) 55%, transparent);
}

.preview-spring-puck {
  position: relative;
  z-index: 2;
  padding: 16px 22px;
  border-radius: 18px;
  display: grid;
  gap: 4px;
  text-align: center;
  max-width: 300px;
}

.preview-spring-badge {
  justify-self: center;
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  color: var(--stage-accent);
  background: color-mix(in srgb, var(--stage-accent) 14%, transparent);
}

.preview-spring-puck strong {
  font-size: 13.5px;
  color: var(--stage-fg);
}

.preview-spring-puck small {
  font-size: 11.5px;
  color: var(--stage-muted);
}

/* Drag Arena */
.preview-drag-arena {
  width: 100%;
  min-height: 240px;
  padding: 24px;
  display: grid;
  place-items: center;
  position: relative;
}

.preview-drag-arena.show-guides::after {
  content: "";
  position: absolute;
  inset: 14px;
  border: 1px dashed var(--stage-line);
  border-radius: 14px;
  pointer-events: none;
}

.preview-drag-card {
  max-width: 260px;
  padding: 16px 18px;
  display: grid;
  gap: 6px;
}

.preview-drag-card p {
  margin: 0;
  font-size: 12.5px;
  color: var(--stage-muted);
}

/* List / Flip / Stagger / Marquee / Shelf / Scroll Stages */
.preview-list-host {
  width: min(420px, 100%);
  display: grid;
  gap: 8px;
}

.preview-sort-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 12px;
  font-size: 13px;
}

.preview-sort-row small {
  margin-left: auto;
  font-size: 11px;
  color: var(--stage-muted);
}

.preview-flip-host,
.preview-stagger-host {
  width: min(460px, 100%);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  cursor: pointer;
}

.preview-flip-tile,
.preview-stagger-tile {
  padding: 14px 16px;
  border-radius: 14px;
  display: grid;
  gap: 4px;
}

.preview-marquee-wrap {
  width: 100%;
  max-width: 560px;
  overflow: hidden;
}

.preview-marquee-pill {
  padding: 12px 18px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.preview-shelf-wrap {
  width: 100%;
  max-width: 560px;
}

.preview-shelf-card {
  width: 200px;
  padding: 16px;
  border-radius: 16px;
  display: grid;
  gap: 6px;
}

.preview-shelf-card small {
  font-size: 11.5px;
  color: var(--stage-muted);
}

.preview-scroll-box {
  width: min(460px, 100%);
  max-height: 220px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--stage-line);
}

.preview-scroll-inner {
  display: grid;
  gap: 12px;
}

.preview-scroll-card {
  padding: 16px;
  border-radius: 14px;
  display: grid;
  gap: 6px;
}

.preview-scroll-card p {
  margin: 0;
  font-size: 12.5px;
  color: var(--stage-muted);
}

.cap-telemetry {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 8px 16px;
  border-top: 1px solid var(--stage-line);
  font-size: 11.5px;
  color: var(--stage-muted);
  font-family: 'DM Mono', monospace;
}

.cap-telemetry strong,
.cap-telemetry code {
  color: var(--stage-fg);
}
.preview-background-frame { position: absolute; inset: 0; overflow: hidden; }
.cap-canvas:has(> .preview-background-frame) { position: relative; padding: 0; min-block-size: 320px; }
.cap-stage.is-compact .cap-canvas:has(> .preview-background-frame) { min-block-size: 220px; }
</style>
