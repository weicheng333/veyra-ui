/**
 * Shared Capability: interaction-motion.basic.stagger-motion
 * Fundamental displacement, scale, rotation & staggered entrance primitives
 * driven by configurable easing curves (cubic-bezier) and timing.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const STAGGER_MOTION_DEFAULTS = Object.freeze({
  effect: 'translate-y',
  distance: 22,
  durationMs: 420,
  staggerMs: 75,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  disabled: false,
})

function buildKeyframes(effect, distance) {
  const d = Number(distance)
  if (effect === 'scale') {
    return [
      { opacity: 0, transform: 'scale(0.84)' },
      { opacity: 1, transform: 'scale(1)' },
    ]
  }
  if (effect === 'rotate') {
    return [
      { opacity: 0, transform: `translateY(${Math.round(d * 0.6)}px) rotate(-6deg)` },
      { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
    ]
  }
  if (effect === 'fade') {
    return [
      { opacity: 0, transform: 'none' },
      { opacity: 1, transform: 'none' },
    ]
  }
  return [
    { opacity: 0, transform: `translate3d(0, ${d}px, 0)` },
    { opacity: 1, transform: 'translate3d(0, 0, 0)' },
  ]
}

export function attachStaggerMotion(element, options = {}) {
  let config = { ...STAGGER_MOTION_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.replay = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    return noop
  }

  let animations = []

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function getTargets() {
    const children = Array.from(element.querySelectorAll('[data-veyra-motion-item]'))
    return children.length ? children : [element]
  }

  function cancelAll() {
    for (const anim of animations) {
      try { anim.cancel() } catch { /* ignore */ }
    }
    animations = []
  }

  function runStagger() {
    cancelAll()
    element.dataset.veyraStagger = String(config.effect)
    const targets = getTargets()
    if (isReduced()) {
      for (const node of targets) {
        node.style.opacity = '1'
        node.style.transform = 'none'
      }
      config.onTelemetry?.({ effect: config.effect, items: targets.length, state: 'reduced-motion' })
      return
    }
    const frames = buildKeyframes(config.effect, config.distance)
    const duration = Math.max(80, Number(config.durationMs))
    const stagger = Math.max(0, Number(config.staggerMs))
    const easing = String(config.easing || STAGGER_MOTION_DEFAULTS.easing)

    targets.forEach((node, index) => {
      if (typeof node.animate === 'function') {
        const anim = node.animate(frames, {
          duration,
          delay: index * stagger,
          easing,
          fill: 'both',
        })
        animations.push(anim)
      }
    })
    config.onTelemetry?.({
      effect: config.effect,
      items: targets.length,
      totalMs: duration + Math.max(0, targets.length - 1) * stagger,
      easing,
    })
  }

  runStagger()

  function detach() {
    cancelAll()
    delete element.dataset.veyraStagger
    for (const node of getTargets()) {
      node.style.removeProperty('opacity')
      node.style.removeProperty('transform')
    }
  }

  detach.updateConfig = nextOptions => {
    const prevEffect = config.effect
    const prevEasing = config.easing
    config = { ...config, ...nextOptions }
    if (prevEffect !== config.effect || prevEasing !== config.easing) {
      runStagger()
    } else {
      config.onTelemetry?.({
        effect: config.effect,
        items: getTargets().length,
        totalMs: Number(config.durationMs) + Math.max(0, getTargets().length - 1) * Number(config.staggerMs),
        easing: String(config.easing),
      })
    }
  }

  detach.replay = () => runStagger()
  detach.trigger = () => runStagger()
  detach.pause = () => {
    for (const anim of animations) {
      try { anim.pause() } catch { /* ignore */ }
    }
  }
  detach.play = () => {
    for (const anim of animations) {
      try { anim.play() } catch { /* ignore */ }
    }
  }

  return detach
}
