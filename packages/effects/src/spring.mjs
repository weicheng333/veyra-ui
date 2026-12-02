/**
 * Shared Capability: interaction-motion.physics.spring
 * Physical harmonic oscillator (mass, stiffness, damping, initialVelocity)
 * with 4-substep integration, interactive drag-and-release pluck physics,
 * and elastic squash/stretch feedback.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const SPRING_DEFAULTS = Object.freeze({
  mass: 1,
  stiffness: 280,
  damping: 10,
  initialVelocity: 680,
  travelDistance: 84,
})

export function computeDampingRatio(config = SPRING_DEFAULTS) {
  const mass = Math.max(0.1, Number(config.mass ?? SPRING_DEFAULTS.mass))
  const stiffness = Math.max(1, Number(config.stiffness ?? SPRING_DEFAULTS.stiffness))
  const damping = Math.max(0.1, Number(config.damping ?? SPRING_DEFAULTS.damping))
  return Number((damping / (2 * Math.sqrt(stiffness * mass))).toFixed(2))
}

export function stepHarmonicSpring(state, target, dtSeconds, config = SPRING_DEFAULTS) {
  const mass = Math.max(0.1, Number(config.mass ?? SPRING_DEFAULTS.mass))
  const stiffness = Math.max(1, Number(config.stiffness ?? SPRING_DEFAULTS.stiffness))
  const damping = Math.max(0.1, Number(config.damping ?? SPRING_DEFAULTS.damping))
  const dt = Math.min(dtSeconds, 0.032)
  let position = state.position
  let velocity = state.velocity
  const h = dt / 4
  for (let i = 0; i < 4; i++) {
    const springForce = -stiffness * (position - target)
    const dampingForce = -damping * velocity
    const acceleration = (springForce + dampingForce) / mass
    velocity += acceleration * h
    position += velocity * h
  }
  const settled = Math.abs(target - position) < 0.04 && Math.abs(velocity) < 0.25
  return settled
    ? { position: target, velocity: 0, settled: true }
    : { position, velocity, settled: false }
}

export function attachSpring(element, options = {}) {
  let config = { ...SPRING_DEFAULTS, ...options }
  if (!element) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    noop.pulse = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    noop.reset = () => {}
    return noop
  }

  let state = { position: 0, velocity: 0 }
  let target = 0
  let paused = false
  let dragging = false
  let dragStartX = 0
  let dragBaseX = 0
  let lastDragX = 0
  let lastDragTime = 0
  let movedEnough = false
  let rafId = 0
  let lastTime = 0

  element.dataset.veyraSpring = 'ready'
  element.style.setProperty('--veyra-spring-x', '0px')
  element.style.setProperty('--veyra-spring-sx', '1')
  element.style.setProperty('--veyra-spring-sy', '1')

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function write(position, velocity = 0) {
    const speedRatio = Math.min(0.12, Math.abs(velocity) / 9000)
    const stretchRatio = dragging ? Math.min(0.08, Math.abs(position) / 1400) : speedRatio
    const sx = (1 + stretchRatio).toFixed(3)
    const sy = (1 - stretchRatio * 0.55).toFixed(3)
    element.style.setProperty('--veyra-spring-x', `${position.toFixed(2)}px`)
    element.style.setProperty('--veyra-spring-sx', sx)
    element.style.setProperty('--veyra-spring-sy', sy)
    config.onTelemetry?.({
      position: Number(position.toFixed(1)),
      velocity: Number(velocity.toFixed(0)),
      target,
      dampingRatio: computeDampingRatio(config),
      paused,
    })
  }

  function tick(now) {
    rafId = 0
    if (paused || dragging) return
    if (isReduced()) {
      state = { position: target, velocity: 0 }
      write(target, 0)
      element.dataset.veyraSpring = 'ready'
      return
    }
    const dt = lastTime ? (now - lastTime) / 1000 : 1 / 60
    lastTime = now
    const next = stepHarmonicSpring(state, target, dt, config)
    state = { position: next.position, velocity: next.velocity }
    write(state.position, state.velocity)
    if (!next.settled && typeof requestAnimationFrame === 'function') {
      element.dataset.veyraSpring = 'oscillating'
      rafId = requestAnimationFrame(tick)
    } else {
      lastTime = 0
      element.dataset.veyraSpring = 'ready'
      write(target, 0)
    }
  }

  function start() {
    paused = false
    lastTime = 0
    if (!rafId && typeof requestAnimationFrame === 'function') {
      element.dataset.veyraSpring = 'oscillating'
      rafId = requestAnimationFrame(tick)
    } else if (typeof requestAnimationFrame !== 'function') {
      state = { position: target, velocity: 0 }
      write(target, 0)
    }
  }

  function pluck() {
    const dist = Number(config.travelDistance ?? SPRING_DEFAULTS.travelDistance)
    const impulse = Number(config.initialVelocity ?? SPRING_DEFAULTS.initialVelocity)
    // Pluck out and spring back to equilibrium (0) with strong elastic oscillation,
    // or toggle when already displaced so every click visibly vibrates!
    if (Math.abs(state.position) < 4 && target === 0) {
      state.position = -dist * 0.85
      state.velocity = impulse
      target = 0
    } else {
      state.position = dist * 0.85
      state.velocity = -impulse
      target = 0
    }
    start()
  }

  const onPointerDown = e => {
    if (e.button !== undefined && e.button !== 0) return
    dragging = true
    movedEnough = false
    dragStartX = e.clientX
    dragBaseX = state.position
    lastDragX = e.clientX
    lastDragTime = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    element.dataset.veyraSpring = 'dragging'
    element.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = e => {
    if (!dragging) return
    const rawDx = e.clientX - dragStartX
    if (Math.abs(rawDx) > 4) movedEnough = true
    const maxPull = Math.max(96, Number(config.travelDistance ?? 84) * 1.45)
    // Rubber-band resistance curve
    const sign = Math.sign(dragBaseX + rawDx)
    const mag = Math.abs(dragBaseX + rawDx)
    const damped = sign * maxPull * (1 - Math.exp(-mag / maxPull))
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const dtMs = Math.max(8, now - lastDragTime)
    state.velocity = ((e.clientX - lastDragX) / dtMs) * 1000 * 0.65
    state.position = damped
    lastDragX = e.clientX
    lastDragTime = now
    write(state.position, state.velocity)
  }

  const onPointerUp = e => {
    if (!dragging) return
    dragging = false
    element.releasePointerCapture?.(e.pointerId)
    if (!movedEnough) {
      pluck()
      return
    }
    target = 0
    start()
  }

  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerup', onPointerUp)
  element.addEventListener('pointercancel', onPointerUp)

  function detach() {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    element.removeEventListener('pointerdown', onPointerDown)
    element.removeEventListener('pointermove', onPointerMove)
    element.removeEventListener('pointerup', onPointerUp)
    element.removeEventListener('pointercancel', onPointerUp)
    delete element.dataset.veyraSpring
    element.style.removeProperty('--veyra-spring-x')
    element.style.removeProperty('--veyra-spring-sx')
    element.style.removeProperty('--veyra-spring-sy')
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    config.onTelemetry?.({
      position: Number(state.position.toFixed(1)),
      velocity: Number(state.velocity.toFixed(0)),
      target,
      dampingRatio: computeDampingRatio(config),
      paused,
    })
  }

  detach.trigger = pluck
  detach.pulse = pluck

  detach.pause = () => {
    paused = true
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  detach.play = () => {
    if (!paused) return
    start()
  }

  detach.reset = () => {
    paused = false
    dragging = false
    target = 0
    state = { position: 0, velocity: 0 }
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    element.dataset.veyraSpring = 'ready'
    write(0, 0)
  }

  return detach
}
