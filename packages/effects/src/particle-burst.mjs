/**
 * Shared Capability: interaction-motion.particle.particle-burst
 * HiDPI Canvas 2D interactive particle engine supporting burst, pointer trail, and attraction modes.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const PARTICLE_BURST_DEFAULTS = Object.freeze({
  mode: 'burst',
  count: 26,
  size: 3.5,
  color: '#f56a1c',
  speed: 3.2,
  lifetimeMs: 780,
  gravity: 0.06,
  disabled: false,
})

export function attachParticleBurst(element, options = {}) {
  let config = { ...PARTICLE_BURST_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    noop.reset = () => {}
    return noop
  }

  let canvas = null
  let ctx = null
  let particles = []
  let rafId = 0
  let paused = false
  let pointerX = 0
  let pointerY = 0
  let pointerInside = false
  let resizeObserver = null

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function syncCanvasSize() {
    if (!canvas) return
    const rect = element.getBoundingClientRect()
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1
    const w = Math.max(1, Math.round(rect.width))
    const h = Math.max(1, Math.round(rect.height))
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    canvas.style.maxWidth = 'none'
    canvas.style.maxHeight = 'none'
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.dataset.veyraParticleCanvas = 'true'
    element.dataset.veyraParticleHost = 'ready'
    element.appendChild(canvas)
    ctx = canvas.getContext('2d')
    syncCanvasSize()
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncCanvasSize)
      resizeObserver.observe(element)
    }
  }

  function spawnAt(x, y, burstCount = Number(config.count)) {
    if (isReduced() || !canvas) return
    const spd = Number(config.speed ?? PARTICLE_BURST_DEFAULTS.speed)
    const sz = Number(config.size ?? PARTICLE_BURST_DEFAULTS.size)
    const life = Math.max(200, Number(config.lifetimeMs ?? PARTICLE_BURST_DEFAULTS.lifetimeMs))
    const now = performance.now()

    for (let i = 0; i < burstCount; i += 1) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.5
      const mag = spd * (0.45 + Math.random() * 0.85)
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag,
        size: sz * (0.65 + Math.random() * 0.7),
        born: now,
        life: life * (0.75 + Math.random() * 0.45),
      })
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220)
    startLoop()
  }

  function step(now) {
    rafId = 0
    if (!ctx || !canvas || paused) return
    const rect = element.getBoundingClientRect()
    ctx.clearRect(0, 0, rect.width, rect.height)
    const gravity = Number(config.gravity ?? PARTICLE_BURST_DEFAULTS.gravity)
    const color = String(config.color ?? PARTICLE_BURST_DEFAULTS.color)

    const alive = []
    for (const p of particles) {
      const age = now - p.born
      if (age >= p.life) continue
      const progress = age / p.life
      if (config.mode === 'attract' && pointerInside) {
        p.vx += (pointerX - p.x) * 0.015
        p.vy += (pointerY - p.y) * 0.015
        p.vx *= 0.92
        p.vy *= 0.92
      } else {
        p.vy += gravity
        p.vx *= 0.985
        p.vy *= 0.985
      }
      p.x += p.vx
      p.y += p.vy
      const alpha = Math.max(0, 1 - progress)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(p.x, p.y, Math.max(0.6, p.size * (1 - progress * 0.35)), 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      alive.push(p)
    }
    particles = alive
    config.onTelemetry?.({ activeParticles: particles.length, mode: config.mode })
    if (particles.length > 0 && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(step)
    }
  }

  function startLoop() {
    if (!rafId && !paused && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(step)
    }
  }

  function onPointerDown(e) {
    const rect = element.getBoundingClientRect()
    pointerX = e.clientX - rect.left
    pointerY = e.clientY - rect.top
    pointerInside = true
    spawnAt(pointerX, pointerY, Number(config.count))
  }

  function onPointerMove(e) {
    const rect = element.getBoundingClientRect()
    pointerX = e.clientX - rect.left
    pointerY = e.clientY - rect.top
    pointerInside = true
    if (config.mode === 'trail') {
      spawnAt(pointerX, pointerY, Math.max(2, Math.round(Number(config.count) / 8)))
    } else if (config.mode === 'attract' && particles.length < Number(config.count)) {
      spawnAt(Math.random() * rect.width, Math.random() * rect.height, 4)
    }
  }

  function onPointerLeave() {
    pointerInside = false
  }

  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove, { passive: true })
  element.addEventListener('pointerleave', onPointerLeave)

  function detach() {
    element.removeEventListener('pointerdown', onPointerDown)
    element.removeEventListener('pointermove', onPointerMove)
    element.removeEventListener('pointerleave', onPointerLeave)
    resizeObserver?.disconnect()
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    canvas?.remove()
    delete element.dataset.veyraParticleHost
    particles = []
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
  }

  detach.trigger = () => {
    const rect = element.getBoundingClientRect()
    spawnAt(rect.width / 2, rect.height / 2, Number(config.count))
  }

  detach.pause = () => {
    paused = true
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    rafId = 0
  }

  detach.play = () => {
    paused = false
    startLoop()
  }

  detach.reset = () => {
    particles = []
    if (ctx && canvas) {
      const rect = element.getBoundingClientRect()
      ctx.clearRect(0, 0, rect.width, rect.height)
    }
    config.onTelemetry?.({ activeParticles: 0, mode: config.mode })
  }

  return detach
}
