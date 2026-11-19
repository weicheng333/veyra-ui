import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Theme context for a route.
 *
 * A theme owns the whole page it is applied to, not just its widgets. While a
 * theme route is mounted, `html`/`body` carry `fg-canvas`, so the backdrop wash
 * and the code slabs come from the active palette (.fg-canvas / .fg-code in the
 * theme package). Leaving the route removes the class and the site's own chrome
 * comes back untouched.
 *
 * The color palette is part of that same context: it is applied on `<html>`
 * while the theme page is open, and it is **reset to the V5 default (smoked)**
 * on the way out — both the attribute and the stored selection. A visitor who
 * leaves the theme must not carry its colors into the rest of the site, and a
 * later visit should start from the default palette rather than a remembered
 * one.
 *
 * Only one theme route is mounted at a time, so a mount counter guards against
 * a brief double-mount (kept for safety if two theme routes ever nest).
 */

export type ThemePalette = 'smoked' | 'rose' | 'polar-lavender'

export const THEME_PALETTES: readonly ThemePalette[] = ['smoked', 'rose', 'polar-lavender']

/** Storage key for the palette chosen on the theme page (page-lifetime only). */
export const PALETTE_STORAGE_KEY = 'veyra:palette'

export const isThemePalette = (value: string | null): value is ThemePalette =>
  value !== null && THEME_PALETTES.includes(value as ThemePalette)

/**
 * Paint the palette. `smoked` is the V5 default, so it is expressed by removing
 * the attribute; the glass layers then resolve from the :root variables.
 *
 * The attribute has to sit on `<html>` (not a subtree): the glass background is
 * composed from `:root` variables, and overlays teleport to `<body>`.
 */
export function applyThemePalette(value: ThemePalette): void {
  const root = document.documentElement
  if (value === 'smoked') delete root.dataset.palette
  else root.dataset.palette = value
}

/** Drop the palette back to the default, in the DOM and in storage. */
export function resetThemePalette(): void {
  delete document.documentElement.dataset.palette
  try {
    localStorage.removeItem(PALETTE_STORAGE_KEY)
  } catch {
    /* localStorage unavailable — the DOM reset above is what matters */
  }
}

let holders = 0

export function useThemeCanvas(): void {
  onMounted(() => {
    holders += 1
    document.documentElement.classList.add('fg-canvas')
    document.body.classList.add('fg-canvas')
  })

  onBeforeUnmount(() => {
    holders = Math.max(0, holders - 1)
    if (holders > 0) return
    document.documentElement.classList.remove('fg-canvas')
    document.body.classList.remove('fg-canvas')
    resetThemePalette()
  })
}
