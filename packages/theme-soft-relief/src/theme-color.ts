export interface SoftReliefPalette {
  dark: boolean
  glowColor: string
  coreColor: string
  themeProgress: number
  glowRgb: [number, number, number]
  coreRgb: [number, number, number]
}

const LIGHT_GLOW: [number, number, number] = [255, 158, 18]
const DARK_GLOW: [number, number, number] = [108, 120, 255]
const LIGHT_CORE: [number, number, number] = [255, 208, 72]
const DARK_CORE: [number, number, number] = [224, 230, 255]

export function resolveSoftReliefPalette(el: Element): SoftReliefPalette {
  const scope = el.closest?.('[data-theme]') as HTMLElement | null
  const theme = scope?.dataset.theme ?? document.documentElement.dataset.theme
  const dark = theme === 'dark'
  return {
    dark,
    glowColor: dark ? '#6c78ff' : '#ff9e12',
    coreColor: dark ? '#e0e6ff' : '#ffd048',
    themeProgress: dark ? 0 : 1,
    glowRgb: dark ? DARK_GLOW : LIGHT_GLOW,
    coreRgb: dark ? DARK_CORE : LIGHT_CORE,
  }
}

export function observeSoftReliefTheme(
  el: Element,
  onChange: (palette: SoftReliefPalette) => void,
): () => void {
  const root = document.documentElement
  const scope = (el.closest?.('[data-theme]') as HTMLElement | null) ?? root
  const targets = scope === root ? [root] : [scope, root]
  let lastDark = resolveSoftReliefPalette(el).dark

  const observer = new MutationObserver(() => {
    const next = resolveSoftReliefPalette(el)
    if (next.dark !== lastDark) {
      lastDark = next.dark
      onChange(next)
    }
  })

  for (const target of targets) {
    observer.observe(target, { attributes: true, attributeFilter: ['data-theme'] })
  }

  return () => observer.disconnect()
}
