/**
 * Shared Capability: interaction-motion.micro.press-ripple
 * Tactile press-down & overshoot rebound combined with pointer-origin expanding ripple.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const PRESS_RIPPLE_DEFAULTS = Object.freeze({
  color: '#f56a1c',
  opacity: 0.34,
  durationMs: 520,
  pressScale: 0.96,
  reboundScale: 1.02,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  disabled: false,
})

export function attachPressRipple(element, options = {}) {
  let config = { ...PRESS_RIPPLE_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    return noop
  }

  let activeTimers = new Set()
  let rippleCount = 0

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function applyStaticVars() {
    element.dataset.veyraPressRipple = 'ready'
    element.style.setProperty('--veyra-ripple-color', String(config.color))
    element.style.setProperty('--veyra-ripple-opacity', String(config.opacity))
    element.style.setProperty('--veyra-ripple-duration', `${Number(config.durationMs)}ms`)
    element.style.setProperty('--veyra-press-scale', String(config.pressScale))
    element.style.setProperty('--veyra-rebound-scale', String(config.reboundScale))
    element.style.setProperty('--veyra-ripple-easing', String(config.easing))
  }

  function spawnRipple(clientX, clientY) {
    if (isReduced()) return
    const rect = element.getBoundingClientRect()
    const cx = typeof clientX === 'number' ? clientX - rect.left : rect.width / 2
    const cy = typeof clientY === 'number' ? clientY - rect.top : rect.height / 2
    const maxRadius = Math.hypot(
      Math.max(cx, rect.width - cx),
      Math.max(cy, rect.height - cy),
    )
    const size = Math.max(48, maxRadius * 2)

    const wave = document.createElement('span')
    wave.dataset.veyraRippleWave = 'true'
    wave.style.width = `${size}px`
    wave.style.height = `${size}px`
    wave.style.left = `${cx - size / 2}px`
    wave.style.top = `${cy - size / 2}px`
    element.appendChild(wave)

    rippleCount += 1
    config.onTelemetry?.({
      originX: Number(cx.toFixed(0)),
      originY: Number(cy.toFixed(0)),
      pressScale: Number(config.pressScale),
      ripples: rippleCount,
    })

    const timer = setTimeout(() => {
      wave.remove()
      activeTimers.delete(timer)
    }, Number(config.durationMs) + 60)
    activeTimers.add(timer)
  }

  function playRebound() {
    if (isReduced() || typeof element.animate !== 'function') return
    element.animate(
      [
        { transform: `scale(${Number(config.pressScale)})` },
        { transform: `scale(${Number(config.reboundScale)})`, offset: 0.55 },
        { transform: 'scale(1)' },
      ],
      {
        duration: Math.min(340, Math.max(160, Math.round(Number(config.durationMs) * 0.55))),
        easing: String(config.easing),
      },
    )
  }

  function onPointerDown(e) {
    element.dataset.veyraPressState = 'pressed'
    spawnRipple(e.clientX, e.clientY)
  }

  function onPointerUp() {
    if (element.dataset.veyraPressState === 'pressed') {
      delete element.dataset.veyraPressState
      playRebound()
    }
  }

  applyStaticVars()
  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointerup', onPointerUp)
  element.addEventListener('pointerleave', onPointerUp)
  element.addEventListener('pointercancel', onPointerUp)

  function detach() {
    element.removeEventListener('pointerdown', onPointerDown)
    element.removeEventListener('pointerup', onPointerUp)
    element.removeEventListener('pointerleave', onPointerUp)
    element.removeEventListener('pointercancel', onPointerUp)
    for (const timer of activeTimers) clearTimeout(timer)
    activeTimers.clear()
    for (const wave of element.querySelectorAll('[data-veyra-ripple-wave]')) wave.remove()
    delete element.dataset.veyraPressRipple
    delete element.dataset.veyraPressState
    for (const prop of [
      '--veyra-ripple-color',
      '--veyra-ripple-opacity',
      '--veyra-ripple-duration',
      '--veyra-press-scale',
      '--veyra-rebound-scale',
      '--veyra-ripple-easing',
    ]) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyStaticVars()
  }

  detach.trigger = () => {
    spawnRipple(undefined, undefined)
    playRebound()
  }

  return detach
}
