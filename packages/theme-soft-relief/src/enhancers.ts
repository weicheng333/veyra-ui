import type { ThemeComponentEnhancerContext, ThemeComponentEnhancerOption } from '@veyra-ui/core/vue'
import { attachThemeLumenRim } from '@veyra-ui/theme-soft-relief/capabilities'
import { attachSoftReliefCaretField } from './lumen-caret.js'
import { observeSoftReliefTheme, resolveSoftReliefPalette } from './theme-color.js'

function isCaretGlowEnabled(el: HTMLElement, ctx: ThemeComponentEnhancerContext): boolean {
  if (ctx.props?.caretGlow === false) return false
  const attr = ctx.attrs?.['caret-glow'] ?? ctx.attrs?.caretGlow
  if (attr === false || attr === 'false') return false
  if (ctx.attrs?.['data-veyra-caret-glow'] === 'off' || el.dataset.veyraCaretGlow === 'off') return false
  return true
}

function isButtonDisabled(el: HTMLElement): boolean {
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
    ? { haloScale: 0.34, restGlow: 0.16, span: 0.13, wash: 0.36, clickFlash: true }
    : { haloScale: 0.28, restGlow: 0, span: 0.12, wash: 0.32, clickFlash: true }
}

export const enhanceSoftReliefButton: ThemeComponentEnhancerOption = (el) => {
  if (el.classList.contains('is-text') || el.classList.contains('is-link')) return
  el.dataset.srLumen = 'component'

  let rimHandle: ReturnType<typeof attachThemeLumenRim> | undefined
  const mountRim = () => {
    if (isButtonDisabled(el)) {
      rimHandle?.()
      rimHandle = undefined
      return
    }
    const palette = resolveSoftReliefPalette(el)
    const cfg = {
      ...buttonProfile(el),
      glowColor: palette.glowColor,
      coreColor: palette.coreColor,
      themeProgress: palette.themeProgress,
    }
    if (rimHandle) {
      rimHandle.updateConfig?.(cfg)
    } else {
      rimHandle = attachThemeLumenRim(el, cfg)
    }
  }

  mountRim()
  const stopTheme = observeSoftReliefTheme(el, (palette) => {
    rimHandle?.updateConfig?.({
      glowColor: palette.glowColor,
      coreColor: palette.coreColor,
      themeProgress: palette.themeProgress,
    })
  })
  const observer = new MutationObserver(() => mountRim())
  observer.observe(el, {
    attributes: true,
    attributeFilter: ['class', 'disabled', 'aria-disabled'],
  })

  return () => {
    observer.disconnect()
    stopTheme()
    rimHandle?.()
    rimHandle = undefined
    delete el.dataset.srLumen
  }
}

export const enhanceSoftReliefSegmented: ThemeComponentEnhancerOption = (el) => {
  el.classList.add('mg-lumen-segmented')
  el.dataset.srLumen = 'component'
  const handles = new Map<HTMLElement, ReturnType<typeof attachThemeLumenRim>>()

  const itemProfile = (item: HTMLElement) =>
    item.classList.contains('is-selected')
      ? { haloScale: 0.34, restGlow: 0, returnToRest: false, span: 0.2, wash: 1, clickFlash: true }
      : { haloScale: 0.4, restGlow: 0, returnToRest: false, span: 0.17, wash: 1, clickFlash: true }

  const syncItems = () => {
    const palette = resolveSoftReliefPalette(el)
    const items = new Set(Array.from(el.querySelectorAll<HTMLElement>('.el-segmented__item')))
    for (const [node, handle] of handles) {
      if (!items.has(node) || node.classList.contains('is-disabled')) {
        handle()
        handles.delete(node)
      }
    }
    for (const item of items) {
      if (item.classList.contains('is-disabled')) continue
      item.dataset.srLumen = 'component'
      const cfg = {
        ...itemProfile(item),
        ...(el.querySelector(':scope > .v-segmented__viewport') ? {
          canvasHost: el,
          canvasViewport: el.querySelector<HTMLElement>(':scope > .v-segmented__viewport')!,
        } : {}),
        glowColor: palette.glowColor,
        coreColor: palette.coreColor,
        themeProgress: palette.themeProgress,
      }
      const existing = handles.get(item)
      if (existing) {
        existing.updateConfig?.(cfg)
      } else {
        handles.set(item, attachThemeLumenRim(item, cfg))
      }
    }
  }

  syncItems()
  const stopTheme = observeSoftReliefTheme(el, (palette) => {
    for (const handle of handles.values()) {
      handle.updateConfig?.({
        glowColor: palette.glowColor,
        coreColor: palette.coreColor,
        themeProgress: palette.themeProgress,
      })
    }
  })
  const observer = new MutationObserver(() => syncItems())
  observer.observe(el, {
    childList: true,
    characterData: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  })

  return () => {
    observer.disconnect()
    stopTheme()
    for (const [node, handle] of handles) {
      handle()
      delete node.dataset.srLumen
    }
    handles.clear()
    delete el.dataset.srLumen
  }
}

export const enhanceSoftReliefInput: ThemeComponentEnhancerOption = {
  props: {
    caretGlow: {
      type: Boolean,
      default: true,
    },
  },
  mount(el, initialCtx) {
    el.dataset.srLumen = 'component'
    let latestCtx = initialCtx
    let detachCaret: (() => void) | undefined
    let attachedWell: HTMLElement | null = null
    let attachedInput: HTMLInputElement | null = null

    const teardownCaret = () => {
      detachCaret?.()
      detachCaret = undefined
      if (attachedWell) delete attachedWell.dataset.srLumen
      attachedWell = null
      attachedInput = null
    }

    const syncCaret = (ctx: ThemeComponentEnhancerContext) => {
      latestCtx = ctx
      const well = el.querySelector<HTMLElement>('.el-input__wrapper')
      const input = el.querySelector<HTMLInputElement>('input.el-input__inner')
      const enabled = isCaretGlowEnabled(el, ctx)
      el.dataset.srCaretGlow = enabled ? 'on' : 'off'

      if (!enabled || !well || !input) {
        teardownCaret()
        return
      }
      if (well === attachedWell && input === attachedInput && detachCaret) {
        return
      }
      teardownCaret()
      attachedWell = well
      attachedInput = input
      well.dataset.srLumen = 'component'
      detachCaret = attachSoftReliefCaretField(well, input)
    }

    syncCaret(initialCtx)
    const observer = new MutationObserver(() => syncCaret(latestCtx))
    observer.observe(el, {
      childList: true,
      subtree: false,
      attributes: true,
      attributeFilter: ['data-veyra-caret-glow'],
    })

    return {
      update(nextCtx) {
        syncCaret(nextCtx)
      },
      unmount() {
        observer.disconnect()
        teardownCaret()
        delete el.dataset.srCaretGlow
        delete el.dataset.srLumen
      },
    }
  },
}

export const enhanceSoftReliefCard: ThemeComponentEnhancerOption = (el) => {
  el.dataset.srLumen = 'component'
  const palette = resolveSoftReliefPalette(el)
  const rimHandle = attachThemeLumenRim(el, {
    haloScale: 0.7,
    restGlow: 0,
    span: 0.08,
    wash: 0.45,
    clickFlash: false,
    glowColor: palette.glowColor,
    coreColor: palette.coreColor,
    themeProgress: palette.themeProgress,
  })
  const stopTheme = observeSoftReliefTheme(el, (next) => {
    rimHandle.updateConfig?.({
      glowColor: next.glowColor,
      coreColor: next.coreColor,
      themeProgress: next.themeProgress,
    })
  })
  return () => {
    stopTheme()
    rimHandle()
    delete el.dataset.srLumen
  }
}

export const softReliefEnhancers: Record<string, ThemeComponentEnhancerOption> = {
  VButton: enhanceSoftReliefButton,
  VSegmented: enhanceSoftReliefSegmented,
  VInput: enhanceSoftReliefInput,
  VCard: enhanceSoftReliefCard,
}
