/**
 * Shared Capability: interaction-motion.spatial.tilt-3d
 * Pointer-driven 3D perspective tilt with smooth rAF damping, Z-layer depth parallax,
 * and directional specular sheen.
 */
import { attachPointerTrack, prefersReducedMotion } from './pointer-track.mjs'

export const TILT_3D_DEFAULTS = Object.freeze({
  perspective: 900,
  maxTilt: 14,
  scale: 1.03,
  followSpeed: 0.2,
  glareOpacity: 0.28,
  depthOffset: 24,
  disabled: false,
})

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

export function attachTilt3D(element, options = {}) {
  let config = { ...TILT_3D_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pulse = () => {}
    noop.reset = () => {}
    return noop
  }

  let currentRx = 0
  let currentRy = 0
  let targetRx = 0
  let targetRy = 0
  let currentScale = 1
  let targetScale = 1
  let glareX = 50
  let glareY = 50
  let active = false
  let rafId = 0
  let pulseTimer = 0

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function applyVars() {
    const reduced = isReduced()
    element.dataset.veyraTilt3d = active ? 'active' : 'ready'
    element.style.setProperty('--veyra-tilt-perspective', `${Number(config.perspective)}px`)
    element.style.setProperty('--veyra-tilt-rx', reduced ? '0deg' : `${currentRx.toFixed(2)}deg`)
    element.style.setProperty('--veyra-tilt-ry', reduced ? '0deg' : `${currentRy.toFixed(2)}deg`)
    element.style.setProperty('--veyra-tilt-scale', reduced ? '1' : currentScale.toFixed(3))
    element.style.setProperty('--veyra-tilt-glare-x', `${glareX.toFixed(1)}%`)
    element.style.setProperty('--veyra-tilt-glare-y', `${glareY.toFixed(1)}%`)
    element.style.setProperty('--veyra-tilt-glare-opacity', active && !reduced ? String(config.glareOpacity) : '0')
    element.style.setProperty('--veyra-tilt-depth', reduced ? '0px' : `${Number(config.depthOffset)}px`)
    config.onTelemetry?.({
      rotateX: Number(currentRx.toFixed(1)),
      rotateY: Number(currentRy.toFixed(1)),
      perspective: Number(config.perspective),
      active,
    })
  }

  function tick() {
    rafId = 0
    if (isReduced()) {
      currentRx = 0; currentRy = 0; currentScale = 1
      applyVars()
      return
    }
    const speed = clamp(Number(config.followSpeed ?? TILT_3D_DEFAULTS.followSpeed), 0.05, 1)
    currentRx += (targetRx - currentRx) * speed
    currentRy += (targetRy - currentRy) * speed
    currentScale += (targetScale - currentScale) * speed
    const settled =
      Math.abs(targetRx - currentRx) < 0.05 &&
      Math.abs(targetRy - currentRy) < 0.05 &&
      Math.abs(targetScale - currentScale) < 0.002
    if (settled) {
      currentRx = targetRx
      currentRy = targetRy
      currentScale = targetScale
    }
    applyVars()
    if (!settled && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    }
  }

  function schedule() {
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else if (typeof requestAnimationFrame !== 'function') {
      currentRx = targetRx; currentRy = targetRy; currentScale = targetScale
      applyVars()
    }
  }

  const detachTrack = attachPointerTrack(element, {
    onMove({ nx, ny }) {
      if (isReduced()) return
      const max = Number(config.maxTilt ?? TILT_3D_DEFAULTS.maxTilt)
      active = true
      targetRy = nx * max
      targetRx = -ny * max
      targetScale = Number(config.scale ?? TILT_3D_DEFAULTS.scale)
      glareX = clamp((nx + 1) * 50, 0, 100)
      glareY = clamp((ny + 1) * 50, 0, 100)
      schedule()
    },
    onLeave() {
      active = false
      targetRx = 0
      targetRy = 0
      targetScale = 1
      glareX = 50
      glareY = 50
      schedule()
    },
  })

  applyVars()

  function detach() {
    detachTrack()
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    if (pulseTimer) clearTimeout(pulseTimer)
    delete element.dataset.veyraTilt3d
    for (const prop of [
      '--veyra-tilt-perspective',
      '--veyra-tilt-rx',
      '--veyra-tilt-ry',
      '--veyra-tilt-scale',
      '--veyra-tilt-glare-x',
      '--veyra-tilt-glare-y',
      '--veyra-tilt-glare-opacity',
      '--veyra-tilt-depth',
    ]) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyVars()
  }

  detach.pulse = () => {
    if (isReduced()) return
    const max = Number(config.maxTilt ?? TILT_3D_DEFAULTS.maxTilt)
    active = true
    targetRx = max * 0.7
    targetRy = -max * 0.85
    targetScale = Number(config.scale ?? TILT_3D_DEFAULTS.scale)
    glareX = 28
    glareY = 24
    schedule()
    if (pulseTimer) clearTimeout(pulseTimer)
    pulseTimer = setTimeout(() => {
      targetRx = -max * 0.55
      targetRy = max * 0.75
      glareX = 76
      glareY = 72
      schedule()
      pulseTimer = setTimeout(() => {
        active = false
        targetRx = 0
        targetRy = 0
        targetScale = 1
        schedule()
      }, 420)
    }, 360)
  }

  detach.reset = () => {
    active = false
    targetRx = 0
    targetRy = 0
    targetScale = 1
    schedule()
  }

  return detach
}
