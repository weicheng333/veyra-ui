import {
  createComponentMotionEnhancer,
  type MotionAttachFn,
  type ThemeComponentEnhancerContext,
  type ThemeComponentEnhancerOption,
} from '@veyra-ui/core/vue'
import { attachThemeLumenRim } from '@veyra-ui/theme-soft-relief/capabilities'
import { attachSoftReliefCaretField } from './lumen-caret.js'
import { observeSoftReliefTheme, resolveSoftReliefPalette } from './theme-color.js'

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

function createSoftReliefAsyncLoaders(
  lumenOverrides?: Record<string, unknown>,
): Record<string, () => Promise<MotionAttachFn>> {
  return Object.fromEntries(
    OPTIONAL_EFFECT_IDS.map((id) => [
      id,
      async () => {
        const { loadSoftReliefEffect } = await import('./motion-loaders.js')
        return loadSoftReliefEffect(id, id === 'lumen-rim' ? lumenOverrides : undefined)
      },
    ]),
  )
}

const asyncLoaders = createSoftReliefAsyncLoaders()

function isCaretGlowEnabled(el: HTMLElement, ctx: ThemeComponentEnhancerContext): boolean {
  if (ctx.props?.caretGlow === false) return false
  const attr = ctx.attrs?.['caret-glow'] ?? ctx.attrs?.caretGlow
  if (attr === false || attr === 'false') return false
  if (ctx.attrs?.['data-veyra-caret-glow'] === 'off' || el.dataset.veyraCaretGlow === 'off') return false
  return true
}

function isDisabledEl(el: HTMLElement): boolean {
  return (
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true' ||
    el.classList.contains('is-disabled') ||
    el.classList.contains('is-loading')
  )
}

function buttonProfile(el: HTMLElement) {
  const isPrimary =
    el.classList.contains('el-button--primary') &&
    !el.classList.contains('is-plain')
  return isPrimary
    ? { haloScale: 0.32, restGlow: 0.08, span: 0.12, wash: 0.28, clickFlash: true }
    : { haloScale: 0.28, restGlow: 0, span: 0.12, wash: 0.28, clickFlash: true }
}

function watchSoftReliefTheme(
  host: HTMLElement,
  effectId: string,
  handle: unknown,
  profileOverrides: Record<string, unknown> = {},
): (() => void) | undefined {
  const updater = (handle as { updateConfig?: (next: Record<string, unknown>) => void } | null)?.updateConfig
  if (!updater) return undefined
  return observeSoftReliefTheme(host, () => {
    void import('./motion-loaders.js').then(({ resolveSoftReliefLazyPreset }) => {
      updater({
        ...resolveSoftReliefLazyPreset(effectId, host),
        ...profileOverrides,
      })
    })
  })
}

export const enhanceSoftReliefButton: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'soft-relief',
  componentName: 'VButton',
  isInactive: (el) =>
    el.classList.contains('is-text') || el.classList.contains('is-link') || isDisabledEl(el),
  syncHandlers: {
    'lumen-rim': (target, host) => {
      host.dataset.srLumen = 'component'
      const palette = resolveSoftReliefPalette(host)
      const handle = attachThemeLumenRim(target, {
        ...buttonProfile(target),
        glowColor: palette.glowColor,
        coreColor: palette.coreColor,
        themeProgress: palette.themeProgress,
      })
      return Object.assign(() => handle(), { updateConfig: handle.updateConfig })
    },
  },
  asyncLoaders,
  onEffectChange: (host) => {
    host.dataset.srLumen = 'component'
  },
  observeTheme: (host, target, effectId, handle) => {
    if (effectId === 'lumen-rim') {
      const ref = handle as { updateConfig?: (next: Record<string, unknown>) => void }
      if (!ref?.updateConfig) return undefined
      return observeSoftReliefTheme(host, (palette) => {
        ref.updateConfig?.({
          ...buttonProfile(target),
          glowColor: palette.glowColor,
          coreColor: palette.coreColor,
          themeProgress: palette.themeProgress,
        })
      })
    }
    return watchSoftReliefTheme(host, effectId, handle)
  },
})

export const enhanceSoftReliefCard: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'soft-relief',
  componentName: 'VCard',
  syncHandlers: {
    'lumen-rim': (target, host) => {
      host.dataset.srLumen = 'component'
      const palette = resolveSoftReliefPalette(host)
      const handle = attachThemeLumenRim(target, {
        haloScale: 0.7,
        restGlow: 0,
        span: 0.08,
        wash: 0.45,
        clickFlash: false,
        glowColor: palette.glowColor,
        coreColor: palette.coreColor,
        themeProgress: palette.themeProgress,
      })
      return Object.assign(() => handle(), { updateConfig: handle.updateConfig })
    },
  },
  asyncLoaders,
  onEffectChange: (host) => {
    host.dataset.srLumen = 'component'
  },
  observeTheme: (host, _target, effectId, handle) => {
    if (effectId === 'lumen-rim') {
      const ref = handle as { updateConfig?: (next: Record<string, unknown>) => void }
      return observeSoftReliefTheme(host, (palette) => {
        ref?.updateConfig?.({
          glowColor: palette.glowColor,
          coreColor: palette.coreColor,
          themeProgress: palette.themeProgress,
        })
      })
    }
    return watchSoftReliefTheme(host, effectId, handle)
  },
})

export const enhanceSoftReliefInput: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'soft-relief',
  componentName: 'VInput',
  extraProps: {
    caretGlow: {
      type: Boolean,
      default: true,
    },
  },
  observeAttributes: ['class', 'disabled', 'aria-disabled', 'data-veyra-caret-glow'],
  resolveTarget: (el) => el.querySelector<HTMLElement>('.el-input__wrapper'),
  isInactive: (el, ctx, effectId) => {
    if (isDisabledEl(el)) return true
    if (effectId === 'caret-glow') return !isCaretGlowEnabled(el, ctx)
    return false
  },
  syncHandlers: {
    'caret-glow': (target, host) => {
      const input = target.querySelector<HTMLInputElement>('input.el-input__inner')
      if (!input) return undefined
      host.dataset.srLumen = 'component'
      target.dataset.srLumen = 'component'
      return attachSoftReliefCaretField(target, input)
    },
  },
  asyncLoaders: createSoftReliefAsyncLoaders({ restGlow: 0, haloScale: 0.45, span: 0.14 }),
  observeTheme: (host, _target, effectId, handle) => {
    if (effectId === 'caret-glow') return undefined
    return watchSoftReliefTheme(host, effectId, handle, effectId === 'lumen-rim' ? { restGlow: 0, haloScale: 0.45, span: 0.14 } : {})
  },
  onEffectChange: (host, target, effectId, ctx) => {
    host.dataset.srLumen = 'component'
    if (target) target.dataset.srLumen = 'component'
    const enabled = isCaretGlowEnabled(host, ctx)
    host.dataset.srCaretGlow =
      enabled && (effectId === 'caret-glow' || effectId === 'lumen-rim' || effectId === 'border-beam')
        ? 'on'
        : 'off'
  },
})

const TAG_LUMEN_PROFILE = { haloScale: 0.35, restGlow: 0, span: 0.16, wash: 0.4 }
const ALERT_LUMEN_PROFILE = { haloScale: 0.55, restGlow: 0, span: 0.1, wash: 0.35, clickFlash: false }

export const enhanceSoftReliefTag: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'soft-relief',
  componentName: 'VTag',
  isInactive: isDisabledEl,
  asyncLoaders: createSoftReliefAsyncLoaders(TAG_LUMEN_PROFILE),
  onEffectChange: (host) => {
    host.dataset.srLumen = 'component'
  },
  observeTheme: (host, _target, effectId, handle) =>
    watchSoftReliefTheme(host, effectId, handle, effectId === 'lumen-rim' ? TAG_LUMEN_PROFILE : {}),
})

export const enhanceSoftReliefCheckTag: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'soft-relief',
  componentName: 'VCheckTag',
  isInactive: isDisabledEl,
  asyncLoaders: createSoftReliefAsyncLoaders(TAG_LUMEN_PROFILE),
  onEffectChange: (host) => {
    host.dataset.srLumen = 'component'
  },
  observeTheme: (host, _target, effectId, handle) =>
    watchSoftReliefTheme(host, effectId, handle, effectId === 'lumen-rim' ? TAG_LUMEN_PROFILE : {}),
})

export const enhanceSoftReliefAlert: ThemeComponentEnhancerOption = createComponentMotionEnhancer({
  themeId: 'soft-relief',
  componentName: 'VAlert',
  asyncLoaders: createSoftReliefAsyncLoaders(ALERT_LUMEN_PROFILE),
  onEffectChange: (host) => {
    host.dataset.srLumen = 'component'
  },
  observeTheme: (host, _target, effectId, handle) =>
    watchSoftReliefTheme(host, effectId, handle, effectId === 'lumen-rim' ? ALERT_LUMEN_PROFILE : {}),
})

export const enhanceSoftReliefSegmented: ThemeComponentEnhancerOption = {
  props: {
    motionEffect: {
      type: String,
      default: 'auto',
    },
  },
  mount(el, initialCtx) {
    el.dataset.srLumen = 'component'
    let latestCtx = initialCtx
    const handles = new Map<HTMLElement, ReturnType<typeof attachThemeLumenRim>>()
    const itemStates = new WeakMap<HTMLElement, { selected: boolean; hasViewport: boolean }>()

    const itemProfile = (selected: boolean) =>
      selected
        ? { haloScale: 0.32, restGlow: 0, returnToRest: false, span: 0.18, wash: 0.72, clickFlash: true }
        : { haloScale: 0.36, restGlow: 0, returnToRest: false, span: 0.16, wash: 0.72, clickFlash: true }

    const clearAll = () => {
      for (const [node, handle] of handles) {
        handle()
        delete node.dataset.srLumen
      }
      handles.clear()
    }

    const syncItems = (ctx: ThemeComponentEnhancerContext) => {
      latestCtx = ctx
      const requested = ctx.props?.motionEffect ?? ctx.attrs?.['motion-effect'] ?? ctx.attrs?.motionEffect
      const disabled = requested === 'none' || requested === false || requested === 'false'
      el.dataset.veyraMotionEffect = disabled ? 'none' : 'lumen-rim'
      el.dataset.veyraActiveMotionEffect = disabled ? 'none' : 'lumen-rim'
      el.classList.toggle('mg-lumen-segmented', !disabled)
      if (disabled) {
        clearAll()
        return
      }
      el.dataset.srLumen = 'component'
      const palette = resolveSoftReliefPalette(el)
      const viewport = el.querySelector<HTMLElement>(':scope > .v-segmented__viewport')
      const hasViewport = Boolean(viewport)
      const items = new Set(Array.from(el.querySelectorAll<HTMLElement>('.el-segmented__item')))
      for (const [node, handle] of handles) {
        if (!items.has(node) || node.classList.contains('is-disabled')) {
          handle()
          delete node.dataset.srLumen
          handles.delete(node)
        }
      }
      for (const item of items) {
        if (item.classList.contains('is-disabled')) continue
        item.dataset.srLumen = 'component'
        const selected = item.classList.contains('is-selected')
        const prev = itemStates.get(item)
        const cfg = {
          ...itemProfile(selected),
          ...(viewport
            ? {
                canvasHost: el,
                canvasViewport: viewport,
              }
            : {}),
          glowColor: palette.glowColor,
          coreColor: palette.coreColor,
          themeProgress: palette.themeProgress,
        }
        const existing = handles.get(item)
        if (existing) {
          if (!prev || prev.selected !== selected || prev.hasViewport !== hasViewport) {
            existing.updateConfig?.(cfg)
            itemStates.set(item, { selected, hasViewport })
          }
        } else {
          handles.set(item, attachThemeLumenRim(item, cfg))
          itemStates.set(item, { selected, hasViewport })
        }
      }
    }

    syncItems(initialCtx)
    const stopTheme = observeSoftReliefTheme(el, (palette) => {
      for (const handle of handles.values()) {
        handle.updateConfig?.({
          glowColor: palette.glowColor,
          coreColor: palette.coreColor,
          themeProgress: palette.themeProgress,
        })
      }
    })
    const observer = new MutationObserver((records) => {
      if (el.dataset.veyraMotionEffect === 'none') return
      const isRelevant = records.some((record) => {
        if (record.type === 'attributes') return true
        return [...record.addedNodes, ...record.removedNodes].some(
          (node) => !(typeof HTMLElement !== 'undefined' && node instanceof HTMLElement && node.classList.contains('veyra-lumen-rim-canvas')),
        )
      })
      if (isRelevant) syncItems(latestCtx)
    })
    observer.observe(el, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    })

    return {
      update(nextCtx) {
        syncItems(nextCtx)
      },
      unmount() {
        observer.disconnect()
        stopTheme()
        clearAll()
        el.classList.remove('mg-lumen-segmented')
        delete el.dataset.srLumen
        delete el.dataset.veyraMotionEffect
        delete el.dataset.veyraActiveMotionEffect
      },
    }
  },
}

export const softReliefEnhancers: Record<string, ThemeComponentEnhancerOption> = {
  VButton: enhanceSoftReliefButton,
  VCard: enhanceSoftReliefCard,
  VInput: enhanceSoftReliefInput,
  VTag: enhanceSoftReliefTag,
  VCheckTag: enhanceSoftReliefCheckTag,
  VAlert: enhanceSoftReliefAlert,
  VSegmented: enhanceSoftReliefSegmented,
}
