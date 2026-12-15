import { attachCaretGlow } from '@veyra-ui/effects/caret-glow'
import { observeSoftReliefTheme, resolveSoftReliefPalette } from './theme-color.js'

/**
 * Soft Relief theme adapter over shared `@veyra-ui/effects/caret-glow`.
 * Preserves reactive light/dark interpolation without duplicating engine math.
 */
export function attachSoftReliefCaretField(host: HTMLElement, input: HTMLInputElement): () => void {
  const palette = resolveSoftReliefPalette(host)
  const handle = attachCaretGlow(host, {
    input,
    glowColor: palette.glowColor,
    coreColor: palette.coreColor,
    themeProgress: palette.themeProgress,
  })
  const stopTheme = observeSoftReliefTheme(host, (next) => {
    handle.updateConfig?.({
      glowColor: next.glowColor,
      coreColor: next.coreColor,
      themeProgress: next.themeProgress,
    })
  })
  return () => {
    stopTheme()
    handle()
  }
}
