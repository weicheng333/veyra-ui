/**
 * Shared Capability: interaction-motion.physics.magnetic
 * Spring-damped magnetic attraction with configurable proximity range, strength,
 * maxOffset, stiffness, damping, and press scale. Outputs via CSS `translate`
 * so active `scale` transforms never collide.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const MAGNETIC_DEFAULTS = Object.freeze({
  range: 24,
  strength: 0.25,
  maxOffset: 8,
  stiffness: 0.18,
  damping: 0.78,
  scaleOnActive: 0.98,
  disabled: false,
})

export function stepMagneticSpring(state, targetX, targetY, config = MAGNETIC_DEFAULTS) {
  const stiffness = Number(config.stiffness ?? MAGNETIC_DEFAULTS.stiffness)
  const damping = Number(config.damping ?? MAGNETIC_DEFAULTS.damping)
  const vx = (state.vx + (targetX - state.x) * stiffness) * damping
  const vy = (state.vy + (targetY - state.y) * stiffness) * damping
  const x = state.x + vx
  const y = state.y + vy
  const settled = Math.abs(targetX - x) < 0.05 && Math.abs(targetY - y) < 0.05 &&
    Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05
  return settled
    ? { x: targetX, y: targetY, vx: 0, vy: 0, settled: true }
    : { x, y, vx, vy, settled: false }
}

export function computeMagneticTarget(nx, ny, config = MAGNETIC_DEFAULTS) {
  const maxOffset = Number(config.maxOffset ?? MAGNETIC_DEFAULTS.maxOffset)
  const strength = Number(config.strength ?? MAGNETIC_DEFAULTS.strength)
  const rawX = nx * maxOffset * strength * 2
  const rawY = ny * maxOffset * strength * 2
  const x = Math.max(-maxOffset, Math.min(maxOffset, rawX))
  const y = Math.max(-maxOffset, Math.min(maxOffset, rawY))
  return { x, y }
}

export function attachMagnetic(element, options = {}) {
  let config = { ...MAGNETIC_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pulse = () => {}
    return noop
  }

  element.dataset.veyraMagnetic = 'ready'
  element.style.setProperty('--veyra-mag-x', '0px')
  element.style.setProperty('--veyra-mag-y', '0px')
  element.style.setProperty('--veyra-mag-active-scale', String(config.scaleOnActive))

  let state = { x: 0, y: 0, vx: 0, vy: 0 }
  let target = { x: 0, y: 0 }
  let rafId = 0
  let pulseTimer = 0
  let active = false

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function writeTransform(x, y) {
    element.style.setProperty('--veyra-mag-x', `${x.toFixed(2)}px`)
    element.style.setProperty('--veyra-mag-y', `${y.toFixed(2)}px`)
    config.onTelemetry?.({ active, x, y, targetX: target.x, targetY: target.y })
  }

  function tick() {
    rafId = 0
    if (isReduced()) {
      state = { x: 0, y: 0, vx: 0, vy: 0 }
      target = { x: 0, y: 0 }
      writeTransform(0, 0)
      return
    }
    const next = stepMagneticSpring(state, target.x, target.y, config)
    state = { x: next.x, y: next.y, vx: next.vx, vy: next.vy }
    writeTransform(state.x, state.y)
    if (!next.settled && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    }
  }

  function schedule() {
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else if (typeof requestAnimationFrame !== 'function') {
      writeTransform(target.x, target.y)
    }
  }

  function onGlobalPointerMove(event) {
    if (event.pointerType === 'touch') return
    if (isReduced() || element.disabled || element.getAttribute('aria-disabled') === 'true') {
      if (active) {
        active = false
        element.dataset.veyraMagnetic = 'ready'
        target = { x: 0, y: 0 }
        schedule()
      }
      return
    }
    const rect = element.getBoundingClientRect()
    // Compensate for current element translation so proximity zone stays stable
    const restLeft = rect.left - state.x
    const restTop = rect.top - state.y
    const range = Math.max(0, Number(config.range ?? MAGNETIC_DEFAULTS.range))
    const withinX = event.clientX >= restLeft - range && event.clientX <= restLeft + rect.width + range
    const withinY = event.clientY >= restTop - range && event.clientY <= restTop + rect.height + range

    if (withinX && withinY) {
      const centerX = restLeft + rect.width / 2
      const centerY = restTop + rect.height / 2
      const halfW = Math.max(rect.width / 2 + range, 1)
      const halfH = Math.max(rect.height / 2 + range, 1)
      const nx = Math.max(-1, Math.min(1, (event.clientX - centerX) / halfW))
      const ny = Math.max(-1, Math.min(1, (event.clientY - centerY) / halfH))
      active = true
      element.dataset.veyraMagnetic = 'active'
      target = computeMagneticTarget(nx, ny, config)
      schedule()
    } else if (active) {
      active = false
      element.dataset.veyraMagnetic = 'ready'
      target = { x: 0, y: 0 }
      schedule()
    }
  }

  function onWindowBlur() {
    if (!active) return
    active = false
    element.dataset.veyraMagnetic = 'ready'
    target = { x: 0, y: 0 }
    schedule()
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onGlobalPointerMove, { passive: true })
    window.addEventListener('blur', onWindowBlur)
  }

  function detach() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', onGlobalPointerMove)
      window.removeEventListener('blur', onWindowBlur)
    }
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    if (pulseTimer) clearTimeout(pulseTimer)
    delete element.dataset.veyraMagnetic
    element.style.removeProperty('--veyra-mag-x')
    element.style.removeProperty('--veyra-mag-y')
    element.style.removeProperty('--veyra-mag-active-scale')
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    element.style.setProperty('--veyra-mag-active-scale', String(config.scaleOnActive))
    if (isReduced()) {
      target = { x: 0, y: 0 }
      schedule()
    }
  }

  detach.pulse = () => {
    if (isReduced()) return
    active = true
    element.dataset.veyraMagnetic = 'active'
    target = computeMagneticTarget(0.85, -0.45, config)
    schedule()
    if (pulseTimer) clearTimeout(pulseTimer)
    pulseTimer = setTimeout(() => {
      active = false
      element.dataset.veyraMagnetic = 'ready'
      target = { x: 0, y: 0 }
      schedule()
    }, 340)
  }

  return detach
}
