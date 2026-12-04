<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MagicStick, InfoFilled, Pointer, CopyDocument } from '@element-plus/icons-vue'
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
} from '@veyra-ui/effects'
import '@veyra-ui/effects/css'
import {
  buildStandaloneUsageCode,
  getDefaultParams,
  type SharedCapabilityRecord,
} from '../../data/sharedCapabilities'

const props = withDefaults(defineProps<{
  capability: SharedCapabilityRecord
  presetParams?: Record<string, unknown>
  surfaceVariant?: 'soft-relief' | 'flat-glass'
  featured?: boolean
  showCopyCode?: boolean
}>(), {
  presetParams: undefined,
  surfaceVariant: 'soft-relief',
  featured: false,
  showCopyCode: false,
})

const emit = defineEmits<{
  open: [capabilityId: string]
}>()

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (lang.value === 'zh' ? zh : en)

const stageContainer = ref<HTMLElement | null>(null)
const stageTarget = ref<HTMLElement | null>(null)
const isLive = ref(false)
const showTechInfo = ref(false)
const copied = ref(false)
const navIdx = ref(0)

let activeHandle: ((() => void) & {
  updateConfig?: (next: Record<string, unknown>) => void
  trigger?: () => void
  replay?: () => void
  pulse?: () => void
}) | null = null

const isBackground = computed(() => props.capability.subcategoryId === 'background-effects')
const isFlatGlass = computed(() => props.surfaceVariant === 'flat-glass')
const primaryCarrier = computed(() => props.capability.applicableCarriers[0] ?? 'Card')
const resolvedParams = computed(() => ({
  ...getDefaultParams(props.capability),
  ...(props.presetParams ?? {}),
}))

const cardShellClass = computed(() =>
  isFlatGlass.value ? 'fg-card is-flat-glass' : 'portal-card is-soft-relief',
)
const stageWellClass = computed(() =>
  isFlatGlass.value ? 'fg-stage-well' : 'lk-well',
)
const raisedChipClass = computed(() =>
  isFlatGlass.value ? 'fg-surface' : 'mg-soft-raised',
)
const miniBtnClass = computed(() =>
  isFlatGlass.value ? 'fg-button ef-mini-btn' : 'button ef-mini-btn',
)

function mountEffect(e?: MouseEvent) {
  if (activeHandle || !stageTarget.value) return
  isLive.value = true
  const el = stageTarget.value
  const opts = resolvedParams.value

  switch (props.capability.id) {
    case 'interaction-motion.behavior.pointer-track':
      activeHandle = attachPointerTrack(el, opts)
      break
    case 'interaction-motion.behavior.edge-snap-drag':
      activeHandle = attachEdgeSnapDrag(el, opts)
      break
    case 'interaction-motion.pattern.drag-sort':
      activeHandle = attachDragSort(el, opts)
      break
    case 'interaction-motion.basic.stagger-motion':
      activeHandle = attachStaggerMotion(el, opts)
      activeHandle.replay?.()
      break
    case 'interaction-motion.micro.goo-indicator':
      activeHandle = attachGooIndicator(el, opts)
      break
    case 'interaction-motion.micro.press-ripple':
      activeHandle = attachPressRipple(el, opts)
      break
    case 'interaction-motion.physics.magnetic':
      activeHandle = attachMagnetic(el, opts)
      break
    case 'interaction-motion.physics.spring':
      activeHandle = attachSpring(el, opts)
      activeHandle.trigger?.()
      break
    case 'interaction-motion.transition.flip-transition':
      activeHandle = attachFlipTransition(el, opts)
      break
    case 'interaction-motion.scroll.scroll-reveal':
      activeHandle = attachScrollReveal(el, opts)
      break
    case 'interaction-motion.text.text-scramble':
      activeHandle = attachTextScramble(el, opts)
      activeHandle.replay?.()
      break
    case 'interaction-motion.lighting.pointer-glow':
      activeHandle = attachPointerGlow(el, opts)
      break
    case 'interaction-motion.lighting.lumen-rim':
      activeHandle = attachLumenRim(el, {
        ...opts,
        trackContainer: stageContainer.value ?? undefined,
        initialPoint: e ? { clientX: e.clientX, clientY: e.clientY } : undefined,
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
      activeHandle.trigger?.()
      break
    case 'interaction-motion.material.liquid-refraction':
      activeHandle = attachLiquidRefraction(el, opts)
      break
    case 'interaction-motion.particle.particle-field':
      activeHandle = attachParticleField(el, { ...opts, particleCount: Number(opts.particleCount ?? 200) })
      break
    case 'interaction-motion.particle.particle-burst':
      activeHandle = attachParticleBurst(el, opts)
      activeHandle.trigger?.()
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

watch(
  resolvedParams,
  next => {
    activeHandle?.updateConfig?.(next)
  },
  { deep: true },
)

function unmountEffect() {
  activeHandle?.()
  activeHandle = null
  isLive.value = false
}

function handleStageInteract(e: Event) {
  e.stopPropagation()
  if (!activeHandle) mountEffect()
  if (props.capability.id === 'interaction-motion.micro.goo-indicator') {
    navIdx.value = (navIdx.value + 1) % 3
    return
  }
  activeHandle?.trigger?.() ?? activeHandle?.replay?.() ?? activeHandle?.pulse?.()
}

async function copyPresetSnippet() {
  try {
    await navigator.clipboard.writeText(buildStandaloneUsageCode(props.capability, resolvedParams.value))
    copied.value = true
    window.setTimeout(() => { copied.value = false }, 1600)
  } catch {
    copied.value = false
  }
}

onMounted(() => { if (isBackground.value) mountEffect() })
onBeforeUnmount(unmountEffect)
</script>

<template>
  <article
    class="ef-card"
    :class="cardShellClass"
    :data-library-card="capability.id"
    @mouseenter="mountEffect"
    @mouseleave="!isBackground && unmountEffect()"
  >
    <div
      ref="stageContainer"
      class="ef-stage"
      :class="[stageWellClass, { 'is-live': isLive }]"
      data-lk-off
      @click="handleStageInteract"
    >
      <span v-if="!isBackground" class="ef-live-dot" :class="{ 'is-active': isLive }">
        {{ isLive ? copy('运行中', 'Live') : copy('悬停体验', 'Hover') }}
      </span>

      <div v-if="isBackground" ref="stageTarget" class="ef-background-field" role="img" :aria-label="copy('背景特效预览画布', 'Background effect preview frame')" />
      <nav
        v-else-if="capability.id === 'interaction-motion.micro.goo-indicator'"
        ref="stageTarget"
        class="ef-mini-nav"
      >
        <span
          v-for="(item, idx) in [copy('总览', 'Home'), copy('动效', 'Motion'), copy('配置', 'Spec')]"
          :key="item"
          class="ef-mini-nav-item"
          :class="{ 'is-current': navIdx === idx }"
          :aria-current="navIdx === idx ? 'true' : undefined"
        >{{ item }}</span>
      </nav>

      <div
        v-else-if="capability.id === 'interaction-motion.basic.stagger-motion' || capability.id === 'interaction-motion.transition.flip-transition'"
        ref="stageTarget"
        class="ef-mini-grid"
      >
        <span v-for="n in 3" :key="n" data-veyra-motion-item data-veyra-flip-item class="ef-mini-chip" :class="raisedChipClass">0{{ n }}</span>
      </div>

      <div
        v-else-if="capability.id === 'interaction-motion.pattern.drag-sort'"
        ref="stageTarget"
        class="ef-mini-list"
      >
        <span v-for="n in 2" :key="n" :data-veyra-sort-item="String(n)" class="ef-mini-row" :class="raisedChipClass">Row 0{{ n }}</span>
      </div>

      <div
        v-else-if="capability.id === 'interaction-motion.basic.marquee'"
        ref="stageTarget"
        class="ef-mini-marquee"
      >
        <div data-veyra-marquee-track>
          <span v-for="n in 6" :key="n" class="ef-mini-chip" :class="raisedChipClass">0{{ (n % 3) + 1 }}</span>
        </div>
      </div>

      <div
        v-else-if="capability.id === 'interaction-motion.text.text-scramble'"
        class="ef-mini-text-wrap"
      >
        <strong ref="stageTarget" class="ef-mini-text" data-veyra-text-source="VEYRA EFFECTS">VEYRA EFFECTS</strong>
      </div>

      <button
        v-else-if="primaryCarrier === 'Button' || primaryCarrier === 'Icon'"
        ref="stageTarget"
        type="button"
        :class="miniBtnClass"
      >
        <VIcon aria-hidden="true"><component :is="primaryCarrier === 'Icon' ? Pointer : MagicStick" /></VIcon>
        <span>{{ capability.name[lang] }}</span>
      </button>

      <div
        v-else
        ref="stageTarget"
        class="ef-mini-surface"
        :class="raisedChipClass"
      >
        <span data-veyra-depth>{{ capability.name[lang] }}</span>
      </div>
    </div>

    <div class="ef-body" @click="emit('open', capability.id)">
      <div class="ef-head">
        <h3>{{ capability.name[lang] }}</h3>
        <button
          type="button"
          class="ef-info-btn"
          :aria-expanded="showTechInfo"
          :title="copy('查看技术信息', 'Toggle technical details')"
          @click.stop="showTechInfo = !showTechInfo"
        >
          <VIcon aria-hidden="true"><InfoFilled /></VIcon>
        </button>
      </div>

      <p class="ef-desc">{{ capability.description[lang] }}</p>

      <div v-if="showTechInfo" class="ef-tech" @click.stop>
        <code>{{ capability.id }}</code>
        <span>v{{ capability.version }} · {{ capability.motionModel }}</span>
        <span v-if="capability.dependencies.length">{{ copy('依赖：', 'Deps: ') }}{{ capability.dependencies.join(', ') }}</span>
      </div>

      <footer class="ef-foot">
        <div class="ef-tags">
          <span class="ef-tag">{{ capability.subcategory[lang] }}</span>
          <span v-if="featured" class="ef-tag is-accent">{{ copy('核心推荐', 'Featured') }}</span>
        </div>
        <div class="ef-actions">
          <button
            v-if="showCopyCode"
            type="button"
            class="ef-copy-btn"
            :title="copy('复制预设代码', 'Copy preset snippet')"
            @click.stop="copyPresetSnippet"
          >
            <VIcon :size="12" aria-hidden="true"><CopyDocument /></VIcon>
            <span>{{ copied ? copy('已复制', 'Copied') : copy('复制', 'Copy') }}</span>
          </button>
          <button
            type="button"
            class="ef-open-btn"
            :data-open-studio="capability.id"
            @click.stop="emit('open', capability.id)"
          >
            {{ copy('进入工作台 →', 'Studio →') }}
          </button>
        </div>
      </footer>
    </div>
  </article>
</template>

<style scoped>
.ef-card {
  --ef-fg: var(--fg, var(--fg-text-primary, #e7e7e9));
  --ef-muted: var(--muted, var(--fg-text-secondary, #9999a2));
  --ef-line: var(--line, var(--fg-divider, rgba(255, 255, 255, 0.08)));
  --ef-accent: var(--accent, var(--fg-accent-light-5, #fab18a));
  --ef-accent-soft: rgb(var(--glow, 245 106 28) / 0.14);
  display: grid;
  grid-template-rows: 148px 1fr;
  padding: 8px 8px 14px;
  border-radius: 22px;
  cursor: pointer;
}
.ef-card.is-flat-glass {
  --ef-fg: var(--fg-text-primary, #e7e7e9);
  --ef-muted: var(--fg-text-secondary, #9999a2);
  --ef-line: var(--fg-divider, rgba(255, 255, 255, 0.08));
  --ef-accent: var(--fg-accent-light-5, #fab18a);
  --ef-accent-soft: rgba(245, 106, 28, 0.14);
  border-radius: 18px;
}
.ef-card.is-flat-glass:is(:hover, :focus-within) {
  outline: 1px solid var(--ef-accent);
  outline-offset: -1px;
}
.ef-stage {
  position: relative;
  display: grid;
  place-items: center;
  padding: 20px;
  border-radius: 15px;
  overflow: hidden;
}
.fg-stage-well {
  background: radial-gradient(ellipse at 50% 42%, rgba(245, 106, 28, 0.08), transparent 65%), var(--fg-surface-deep, #151518);
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.07));
  border-radius: 13px;
}
.ef-live-dot {
  position: absolute;
  top: 8px;
  right: 10px;
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  color: var(--ef-muted);
  background: color-mix(in srgb, var(--ef-fg) 7%, transparent);
  pointer-events: none;
  z-index: 3;
}
.ef-live-dot.is-active {
  color: var(--ef-accent);
  background: var(--ef-accent-soft);
}
.ef-mini-btn {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 0 16px;
  border-radius: 13px;
  font-size: 12.5px;
  font-weight: 600;
}
.ef-mini-surface {
  padding: 12px 18px;
  border-radius: 14px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ef-fg);
}
.ef-mini-nav {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 13px;
  background: color-mix(in srgb, var(--ef-fg) 8%, transparent);
}
.ef-mini-nav-item {
  padding: 5px 10px;
  border-radius: 9px;
  font-size: 11.5px;
  color: var(--ef-muted);
}
.ef-mini-nav-item.is-current {
  color: var(--ef-fg);
  font-weight: 600;
}
.ef-mini-grid {
  display: flex;
  gap: 8px;
}
.ef-mini-marquee {
  width: 100%;
}
.ef-mini-chip {
  padding: 8px 13px;
  border-radius: 11px;
  font-family: 'DM Mono', monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ef-fg);
}
.ef-mini-list {
  display: grid;
  gap: 6px;
  width: 156px;
}
.ef-mini-row {
  padding: 6px 12px;
  border-radius: 10px;
  font-size: 11.5px;
  font-family: 'DM Mono', monospace;
  color: var(--ef-fg);
}
.ef-mini-text-wrap {
  padding: 6px 10px;
}
.ef-mini-text {
  font-family: 'DM Mono', monospace;
  font-size: 13.5px;
  letter-spacing: 0.04em;
  color: var(--ef-fg);
}
.ef-body {
  padding: 12px 8px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ef-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}
.ef-head h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  line-height: 1.35;
  color: var(--ef-fg);
}
.ef-info-btn {
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 0;
  background: color-mix(in srgb, var(--ef-fg) 7%, transparent);
  color: var(--ef-muted);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.ef-info-btn:hover {
  color: var(--ef-fg);
  background: color-mix(in srgb, var(--ef-fg) 12%, transparent);
}
.ef-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--ef-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}
.ef-tech {
  padding: 8px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--ef-fg) 6%, transparent);
  display: grid;
  gap: 3px;
  font-size: 11px;
  color: var(--ef-muted);
}
.ef-tech code {
  color: var(--ef-accent);
  font-family: 'DM Mono', monospace;
  word-break: break-all;
}
.ef-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--ef-line);
}
.ef-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.ef-tag {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 7px;
  color: var(--ef-muted);
  background: color-mix(in srgb, var(--ef-fg) 7%, transparent);
}
.ef-tag.is-accent {
  color: var(--ef-accent);
  background: var(--ef-accent-soft);
}
.ef-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.ef-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 7px;
  border: 1px solid var(--ef-line);
  background: transparent;
  color: var(--ef-muted);
  font-size: 11.5px;
  cursor: pointer;
}
.ef-copy-btn:hover {
  color: var(--ef-fg);
  border-color: var(--ef-accent);
}
.ef-open-btn {
  border: 0;
  background: transparent;
  color: var(--ef-accent);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 4px;
}
.ef-open-btn:hover {
  text-decoration: underline;
}
.ef-background-field { position: absolute; inset: 0; overflow: hidden; }
</style>
