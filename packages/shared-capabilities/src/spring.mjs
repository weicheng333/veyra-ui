/**
 * Shared Capability: interaction-motion.physics.spring
 * Physical harmonic oscillator (mass, stiffness, damping, initialVelocity)
 * driving CSS custom property --veyra-spring-x for tactile motion transitions.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const SPRING_DEFAULTS = Object.freeze({
  mass: 1,
  stiffness: 180,
  damping: 18,
  initialVelocity: 0,
  travelDistance: 64,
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
  const springForce = -stiffness * (state.position - target)
  const dampingForce = -damping * state.velocity
  const acceleration = (springForce + dampingForce) / mass
  const velocity = state.velocity + acceleration * dt
  const position = state.position + velocity * dt
  const settled = Math.abs(target - position) < 0.08 && Math.abs(velocity) < 0.5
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
    noop.pause = () => {}
    noop.play = () => {}
    noop.reset = () => {}
    return noop
  }

  let state = { position: 0, velocity: 0 }
  let target = 0
  let paused = false
  let rafId = 0
  let lastTime = 0

  element.dataset.veyraSpring = 'ready'
  element.style.setProperty('--veyra-spring-x', '0px')

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function write(position) {
    element.style.setProperty('--veyra-spring-x', `${position.toFixed(2)}px`)
    config.onTelemetry?.({
      position,
      velocity: state.velocity,
      target,
      dampingRatio: computeDampingRatio(config),
      paused,
    })
  }

  function tick(now) {
    rafId = 0
    if (paused) return
    if (isReduced()) {
      state = { position: target, velocity: 0 }
      write(target)
      return
    }
    const dt = lastTime ? (now - lastTime) / 1000 : 1 / 60
    lastTime = now
    const next = stepHarmonicSpring(state, target, dt, config)
    state = { position: next.position, velocity: next.velocity }
    write(state.position)
    if (!next.settled && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else {
      lastTime = 0
    }
  }

  function start() {
    paused = false
    lastTime = 0
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else if (typeof requestAnimationFrame !== 'function') {
      state = { position: target, velocity: 0 }
      write(target)
    }
  }

  function detach() {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    delete element.dataset.veyraSpring
    element.style.removeProperty('--veyra-spring-x')
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    config.onTelemetry?.({
      position: state.position,
      velocity: state.velocity,
      target,
      dampingRatio: computeDampingRatio(config),
      paused,
    })
  }

  detach.trigger = () => {
    const dist = Number(config.travelDistance ?? SPRING_DEFAULTS.travelDistance)
    target = Math.abs(target) < 1 ? dist : 0
    state.velocity = Number(config.initialVelocity ?? 0) * (target > 0 ? 1 : -1)
    start()
  }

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
    target = 0
    state = { position: 0, velocity: 0 }
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    write(0)
  }

  return detach
}
