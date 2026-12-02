/**
 * Shared Capability: interaction-motion.basic.marquee
 * Bidirectional Continuous Marquee (双向无缝跑马灯).
 *
 * Smooth infinite horizontal loop with configurable duration, direction,
 * gap, edge mask fade, hover pause, and prefers-reduced-motion safety.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const MARQUEE_DEFAULTS = Object.freeze({
  durationSec: 28,
  direction: 'left',
  gap: 14,
  pauseOnHover: true,
  edgeFadePercent: 9,
  disabled: false,
})

export function attachMarquee(element, options = {}) {
  let config = { ...MARQUEE_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    noop.replay = () => {}
    return noop
  }

  let paused = false

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function applyVars() {
    const reduced = isReduced()
    const dir = String(config.direction || MARQUEE_DEFAULTS.direction)
    const dur = Math.max(4, Number(config.durationSec ?? MARQUEE_DEFAULTS.durationSec))
    const gap = Math.max(0, Number(config.gap ?? MARQUEE_DEFAULTS.gap))
    const fade = Math.max(0, Math.min(25, Number(config.edgeFadePercent ?? MARQUEE_DEFAULTS.edgeFadePercent)))

    element.dataset.veyraMarquee = reduced ? 'reduced' : (paused ? 'paused' : 'running')
    element.dataset.veyraMarqueeDirection = dir
    element.dataset.veyraMarqueeHoverPause = config.pauseOnHover ? 'true' : 'false'
    element.style.setProperty('--veyra-marquee-duration', `${dur}s`)
    element.style.setProperty('--veyra-marquee-gap', `${gap}px`)
    element.style.setProperty('--veyra-marquee-fade', `${fade}%`)
    element.style.setProperty('--veyra-marquee-play-state', reduced || paused ? 'paused' : 'running')

    config.onTelemetry?.({
      state: reduced ? 'reduced-motion' : (paused ? 'paused' : 'running'),
      direction: dir,
      durationSec: dur,
      gap,
    })
  }

  applyVars()

  function detach() {
    delete element.dataset.veyraMarquee
    delete element.dataset.veyraMarqueeDirection
    delete element.dataset.veyraMarqueeHoverPause
    for (const prop of [
      '--veyra-marquee-duration',
      '--veyra-marquee-gap',
      '--veyra-marquee-fade',
      '--veyra-marquee-play-state',
    ]) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = next => {
    config = { ...config, ...next }
    applyVars()
  }

  detach.pause = () => {
    paused = true
    applyVars()
  }

  detach.play = () => {
    paused = false
    applyVars()
  }

  detach.replay = () => {
    const track = element.querySelector?.('[data-veyra-marquee-track]')
    if (track) {
      track.style.animation = 'none'
      void track.offsetWidth
      track.style.removeProperty('animation')
    }
    paused = false
    applyVars()
  }

  return detach
}
