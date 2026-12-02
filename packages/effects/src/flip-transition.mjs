/**
 * Shared Capability: interaction-motion.transition.flip-transition
 * First-Last-Invert-Play (FLIP) shared layout transition across container items.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const FLIP_TRANSITION_DEFAULTS = Object.freeze({
  durationMs: 420,
  staggerMs: 35,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  scaleTransform: true,
  disabled: false,
})

const LAYOUT_STATES = ['grid', 'list', 'featured']

export function attachFlipTransition(container, options = {}) {
  let config = { ...FLIP_TRANSITION_DEFAULTS, ...options }
  if (!container || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    noop.reset = () => {}
    return noop
  }

  let layoutIndex = 0
  let animations = []

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function getItems() {
    return Array.from(container.querySelectorAll('[data-veyra-flip-item]'))
  }

  function applyLayout(nextState) {
    const items = getItems()
    const firstRects = new Map(items.map(el => [el, el.getBoundingClientRect()]))

    container.dataset.veyraFlip = 'ready'
    container.dataset.veyraFlipLayout = nextState

    for (const anim of animations) {
      try { anim.cancel() } catch { /* ignore */ }
    }
    animations = []

    if (isReduced()) {
      config.onTelemetry?.({ layout: nextState, items: items.length, mode: 'reduced-motion' })
      return
    }

    const duration = Math.max(100, Number(config.durationMs))
    const stagger = Math.max(0, Number(config.staggerMs))
    const easing = String(config.easing || FLIP_TRANSITION_DEFAULTS.easing)

    items.forEach((el, index) => {
      const first = firstRects.get(el)
      if (!first || first.width === 0 || first.height === 0) return
      const last = el.getBoundingClientRect()
      const dx = first.left - last.left
      const dy = first.top - last.top
      const sx = config.scaleTransform && last.width > 0 ? first.width / last.width : 1
      const sy = config.scaleTransform && last.height > 0 ? first.height / last.height : 1
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return

      if (typeof el.animate === 'function') {
        const anim = el.animate(
          [
            { transformOrigin: 'top left', transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
            { transformOrigin: 'top left', transform: 'translate3d(0, 0, 0) scale(1, 1)' },
          ],
          {
            duration,
            delay: index * stagger,
            easing,
          },
        )
        animations.push(anim)
      }
    })

    config.onTelemetry?.({
      layout: nextState,
      items: items.length,
      durationMs: duration,
      easing,
    })
  }

  container.dataset.veyraFlip = 'ready'
  container.dataset.veyraFlipLayout = LAYOUT_STATES[layoutIndex]
  config.onTelemetry?.({ layout: LAYOUT_STATES[layoutIndex], items: getItems().length })

  function detach() {
    for (const anim of animations) {
      try { anim.cancel() } catch { /* ignore */ }
    }
    animations = []
    delete container.dataset.veyraFlip
    delete container.dataset.veyraFlipLayout
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
  }

  detach.trigger = () => {
    layoutIndex = (layoutIndex + 1) % LAYOUT_STATES.length
    applyLayout(LAYOUT_STATES[layoutIndex])
  }

  detach.reset = () => {
    layoutIndex = 0
    applyLayout(LAYOUT_STATES[0])
  }

  return detach
}
