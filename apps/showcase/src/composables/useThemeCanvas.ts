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
 * Only one theme route is mounted at a time, so a mount counter guards against
 * a brief double-mount (kept for safety if two theme routes ever nest).
 */
let holders = 0

export function useThemeCanvas(): void {
  onMounted(() => {
    holders += 1
    document.documentElement.classList.add('fg-canvas')
    document.body.classList.add('fg-canvas')
  })

  onBeforeUnmount(() => {
    holders = Math.max(0, holders - 1)
    if (holders === 0) {
      document.documentElement.classList.remove('fg-canvas')
      document.body.classList.remove('fg-canvas')
    }
  })
}
