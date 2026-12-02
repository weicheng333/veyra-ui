/**
 * Shared Capability: interaction-motion.lighting.pointer-glow
 * Tracks pointer coordinates via pointer-track with configurable followSpeed
 * lerp smoothing, color, radius, spread, intensity, and blendMode.
 */
import { attachPointerTrack, prefersReducedMotion } from './pointer-track.mjs'

export const POINTER_GLOW_DEFAULTS = Object.freeze({
  radius: 180,
  intensity: 0.22,
  spread: 70,
  followSpeed: 0.3,
  color: '#ffffff',
  blendMode: 'normal',
  disabled: false,
})

export function attachPointerGlow(element, options = {}) {
  let config = { ...POINTER_GLOW_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pulse = () => {}
    return noop
  }

  let currentX = 0
  let currentY = 0
  let targetX = 0
  let targetY = 0
  let active = false
  let rafId = 0
  let pulseTimer = 0

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function applyStaticVars() {
    element.style.setProperty('--veyra-glow-radius', `${config.radius}px`)
    element.style.setProperty('--veyra-glow-intensity', String(config.intensity))
    element.style.setProperty('--veyra-glow-spread', `${config.spread}%`)
    element.style.setProperty('--veyra-glow-color', config.color)
    element.style.setProperty('--veyra-glow-blend', config.blendMode)
    if (active && !isReduced()) {
      element.style.setProperty('--veyra-glow-opacity', String(config.intensity))
    } else if (isReduced()) {
      element.style.setProperty('--veyra-glow-opacity', '0')
    }
  }

  element.dataset.veyraPointerGlow = 'ready'
  applyStaticVars()
  element.style.setProperty('--veyra-glow-opacity', '0')

  function writePos(x, y) {
    element.style.setProperty('--veyra-glow-x', `${x.toFixed(1)}px`)
    element.style.setProperty('--veyra-glow-y', `${y.toFixed(1)}px`)
    config.onTelemetry?.({ active, x, y, targetX, targetY })
  }

  function tick() {
    rafId = 0
    if (isReduced()) {
      element.style.setProperty('--veyra-glow-opacity', '0')
      return
    }
    const speed = Math.max(0.05, Math.min(1, Number(config.followSpeed ?? POINTER_GLOW_DEFAULTS.followSpeed)))
    currentX += (targetX - currentX) * speed
    currentY += (targetY - currentY) * speed
    const settled = Math.abs(targetX - currentX) < 0.4 && Math.abs(targetY - currentY) < 0.4
    if (settled) {
      currentX = targetX
      currentY = targetY
    }
    writePos(currentX, currentY)
    if (!settled && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    }
  }

  function schedule() {
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else if (typeof requestAnimationFrame !== 'function') {
      currentX = targetX
      currentY = targetY
      writePos(currentX, currentY)
    }
  }

  const detachTrack = attachPointerTrack(element, {
    onEnter({ x, y }) {
      if (isReduced()) return
      currentX = x
      currentY = y
      targetX = x
      targetY = y
      active = true
      element.dataset.veyraPointerGlow = 'active'
      element.style.setProperty('--veyra-glow-opacity', String(config.intensity))
      writePos(x, y)
    },
    onMove({ x, y }) {
      if (isReduced()) {
        element.style.setProperty('--veyra-glow-opacity', '0')
        return
      }
      active = true
      targetX = x
      targetY = y
      element.dataset.veyraPointerGlow = 'active'
      element.style.setProperty('--veyra-glow-opacity', String(config.intensity))
      schedule()
    },
    onLeave() {
      active = false
      element.dataset.veyraPointerGlow = 'ready'
      element.style.setProperty('--veyra-glow-opacity', '0')
      config.onTelemetry?.({ active: false, x: currentX, y: currentY, targetX, targetY })
    },
  })

  function detach() {
    detachTrack()
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    if (pulseTimer) clearTimeout(pulseTimer)
    delete element.dataset.veyraPointerGlow
    for (const prop of [
      '--veyra-glow-x',
      '--veyra-glow-y',
      '--veyra-glow-radius',
      '--veyra-glow-intensity',
      '--veyra-glow-spread',
      '--veyra-glow-color',
      '--veyra-glow-blend',
      '--veyra-glow-opacity',
    ]) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyStaticVars()
  }

  detach.pulse = () => {
    if (isReduced()) return
    const rect = element.getBoundingClientRect()
    const w = Math.max(rect.width, 120)
    const h = Math.max(rect.height, 80)
    currentX = w * 0.2
    currentY = h * 0.35
    targetX = w * 0.8
    targetY = h * 0.65
    active = true
    element.dataset.veyraPointerGlow = 'active'
    element.style.setProperty('--veyra-glow-opacity', String(config.intensity))
    schedule()
    if (pulseTimer) clearTimeout(pulseTimer)
    pulseTimer = setTimeout(() => {
      active = false
      element.dataset.veyraPointerGlow = 'ready'
      element.style.setProperty('--veyra-glow-opacity', '0')
    }, 650)
  }

  return detach
}
