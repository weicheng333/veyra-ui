import {
  createComponentMotionEnhancer,
  type MotionAttachFn,
  type ThemeComponentEnhancerContext,
  type ThemeComponentEnhancerOption,
} from '@veyra-ui/core/vue'
import {
  THEME_CAPABILITY_PRESETS,
  attachThemeGooIndicator,
  attachThemeMagnetic,
  attachThemePointerGlow,
} from '@veyra-ui/theme-flat-glass/capabilities'

const OPTIONAL_EFFECT_IDS = [
  'lumen-rim',
  'caret-glow',
  'border-beam',
  'scan-light',
  'laser-glow',
  'pointer-glow',
  'press-ripple',
  'magnetic',
] as const

function createFlatGlassAsyncLoaders(
  lumenOverrides: Record<string, unknown> = { restGlow: 0, haloScale: 0.4, span: 0.14, clickFlash: false },
): Record<string, () => Promise<MotionAttachFn>> {
  return Object.fromEntries(
    OPTIONAL_EFFECT_IDS.map((id) => [
      id,
      async () => {
        const { loadFlatGlassEffect } = await import('./motion-loaders.js')
        return loadFlatGlassEffect(id, id === 'lumen-rim' ? lumenOverrides : undefined)
      },
    ]),
  )
}

function isInactiveEl(el: HTMLElement): boolean {
  return (
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true' ||
    el.classList.contains('is-disabled') ||
    el.classList.contains('is-loading')
  )
}

export const enhanceFlatGlassButton: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'flat-glass',
  componentName: 'VButton',
  isInactive: (el) =>
    el.classList.contains('is-text') || el.classList.contains('is-link') || isInactiveEl(el),
  syncHandlers: {
    magnetic: (target) => {
      const preset = THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic'] ?? {}
      const handle = attachThemeMagnetic(target, { ...preset, disabled: false })
      return () => handle()
    },
  },
  asyncLoaders: createFlatGlassAsyncLoaders({ restGlow: 0, haloScale: 0.3, span: 0.14, clickFlash: true }),
})

export const enhanceFlatGlassCard: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'flat-glass',
  componentName: 'VCard',
  syncHandlers: {
    'pointer-glow': (target) => {
      const preset = THEME_CAPABILITY_PRESETS['interaction-motion.lighting.pointer-glow'] ?? {}
      const handle = attachThemePointerGlow(target, preset)
      return () => handle()
    },
  },
  asyncLoaders: createFlatGlassAsyncLoaders({ haloScale: 0.7, restGlow: 0, span: 0.08, wash: 0.45, clickFlash: false }),
})

export const enhanceFlatGlassInput: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'flat-glass',
  componentName: 'VInput',
  resolveTarget: (el) => el.querySelector<HTMLElement>('.el-input__wrapper'),
  isInactive: isInactiveEl,
  asyncLoaders: createFlatGlassAsyncLoaders({ restGlow: 0, haloScale: 0.45, span: 0.14 }),
})

export const enhanceFlatGlassTag: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'flat-glass',
  componentName: 'VTag',
  isInactive: isInactiveEl,
  asyncLoaders: createFlatGlassAsyncLoaders({ haloScale: 0.35, restGlow: 0, span: 0.16, wash: 0.4 }),
})

export const enhanceFlatGlassCheckTag: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'flat-glass',
  componentName: 'VCheckTag',
  isInactive: isInactiveEl,
  asyncLoaders: createFlatGlassAsyncLoaders({ haloScale: 0.35, restGlow: 0, span: 0.16, wash: 0.4 }),
})

export const enhanceFlatGlassAlert: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'flat-glass',
  componentName: 'VAlert',
  asyncLoaders: createFlatGlassAsyncLoaders({ haloScale: 0.55, restGlow: 0, span: 0.1, wash: 0.35, clickFlash: false }),
})

export const enhanceFlatGlassSegmented: ThemeComponentEnhancerOption = {
  props: {
    motionEffect: {
      type: String,
      default: 'auto',
    },
  },
  mount(el, initialCtx) {
    let activeHandle: ReturnType<typeof attachThemeGooIndicator> | null = null

    const sync = (ctx: ThemeComponentEnhancerContext) => {
      const requested = ctx.props?.motionEffect ?? ctx.attrs?.['motion-effect'] ?? ctx.attrs?.motionEffect
      const disabled = requested === 'none' || requested === false || requested === 'false'
      el.dataset.veyraMotionEffect = disabled ? 'none' : 'goo-indicator'
      el.dataset.veyraActiveMotionEffect = disabled ? 'none' : 'goo-indicator'
      if (disabled) {
        activeHandle?.()
        activeHandle = null
        return
      }
      if (!activeHandle) {
        const group = (el.querySelector('.el-segmented__group') as HTMLElement | null) ?? el
        const preset = THEME_CAPABILITY_PRESETS['interaction-motion.micro.goo-indicator'] ?? {}
        activeHandle = attachThemeGooIndicator(group, {
          ...preset,
          activeSelector: '.el-segmented__item.is-selected:not(.is-disabled)',
          itemSelector: '.el-segmented__item',
          padX: 0,
        })
      }
    }

    sync(initialCtx)
    return {
      update(nextCtx) {
        sync(nextCtx)
      },
      unmount() {
        activeHandle?.()
        activeHandle = null
        delete el.dataset.veyraMotionEffect
        delete el.dataset.veyraActiveMotionEffect
      },
    }
  },
}

export const flatGlassEnhancers: Record<string, ThemeComponentEnhancerOption> = {
  VButton: enhanceFlatGlassButton,
  VCard: enhanceFlatGlassCard,
  VInput: enhanceFlatGlassInput,
  VTag: enhanceFlatGlassTag,
  VCheckTag: enhanceFlatGlassCheckTag,
  VAlert: enhanceFlatGlassAlert,
  VSegmented: enhanceFlatGlassSegmented,
}
