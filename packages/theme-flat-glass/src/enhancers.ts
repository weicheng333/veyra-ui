import type { ThemeComponentEnhancer } from '@veyra-ui/core/vue'
import {
  THEME_CAPABILITY_PRESETS,
  attachThemeGooIndicator,
  attachThemeMagnetic,
  attachThemePointerGlow,
} from '@veyra-ui/theme-flat-glass/capabilities'

function isInactiveButton(el: HTMLElement): boolean {
  return (
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true' ||
    el.classList.contains('is-disabled') ||
    el.classList.contains('is-loading')
  )
}

export const enhanceFlatGlassButton: ThemeComponentEnhancer = (el) => {
  if (el.classList.contains('is-text') || el.classList.contains('is-link')) return
  const preset = THEME_CAPABILITY_PRESETS['interaction-motion.physics.magnetic'] ?? {}
  const handle = attachThemeMagnetic(el, {
    ...preset,
    disabled: isInactiveButton(el),
  })
  const observer = new MutationObserver(() => {
    handle.updateConfig?.({ disabled: isInactiveButton(el) })
  })
  observer.observe(el, {
    attributes: true,
    attributeFilter: ['class', 'disabled', 'aria-disabled'],
  })
  return () => {
    observer.disconnect()
    handle()
  }
}

export const enhanceFlatGlassSegmented: ThemeComponentEnhancer = (el) => {
  const group = (el.querySelector('.el-segmented__group') as HTMLElement | null) ?? el
  const preset = THEME_CAPABILITY_PRESETS['interaction-motion.micro.goo-indicator'] ?? {}
  const handle = attachThemeGooIndicator(group, {
    ...preset,
    activeSelector: '.el-segmented__item.is-selected:not(.is-disabled)',
    itemSelector: '.el-segmented__item',
    padX: 0,
  })
  return () => {
    handle()
  }
}

export const enhanceFlatGlassCard: ThemeComponentEnhancer = (el) => {
  const preset = THEME_CAPABILITY_PRESETS['interaction-motion.lighting.pointer-glow'] ?? {}
  const handle = attachThemePointerGlow(el, preset)
  return () => {
    handle()
  }
}

export const flatGlassEnhancers: Record<string, ThemeComponentEnhancer> = {
  VButton: enhanceFlatGlassButton,
  VSegmented: enhanceFlatGlassSegmented,
  VCard: enhanceFlatGlassCard,
}
