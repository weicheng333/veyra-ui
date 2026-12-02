/**
 * Shared Capability: interaction-motion.text.text-scramble
 * Text kinetic engine supporting character scramble reveal, typewriter cadence, and numeric roll.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const TEXT_SCRAMBLE_DEFAULTS = Object.freeze({
  mode: 'scramble',
  durationMs: 900,
  speedMs: 36,
  charset: 'alphanumeric',
  loop: false,
  disabled: false,
})

const CHARSETS = {
  alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  symbols: '+#*/<>[]{}—=~$%',
  hex: '0123456789ABCDEF',
}

export function attachTextScramble(element, options = {}) {
  let config = { ...TEXT_SCRAMBLE_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.replay = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    return noop
  }

  const originalText = (element.dataset.veyraTextSource || element.textContent || 'VEYRA MOTION 2026').trim()
  element.dataset.veyraTextSource = originalText

  let rafId = 0
  let loopTimer = 0
  let paused = false
  let startTime = 0
  let pausedAt = 0
  let lastTick = 0

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function stopTimers() {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    if (loopTimer) clearTimeout(loopTimer)
    rafId = 0
    loopTimer = 0
  }

  function formatFrame(progress) {
    const mode = String(config.mode || 'scramble')
    if (mode === 'typewriter') {
      const count = Math.ceil(originalText.length * progress)
      return originalText.slice(0, count)
    }
    if (mode === 'numeric-roll') {
      const targetNum = Number(originalText.replace(/[^0-9.]/g, '')) || 12840
      const current = Math.round(targetNum * progress)
      return `${current.toLocaleString('en-US')} ops/s`
    }
    const pool = CHARSETS[config.charset] || CHARSETS.alphanumeric
    const lockedCount = Math.floor(originalText.length * progress)
    let out = ''
    for (let i = 0; i < originalText.length; i += 1) {
      const ch = originalText[i]
      if (ch === ' ' || i < lockedCount) {
        out += ch
      } else {
        out += pool[Math.floor(Math.random() * pool.length)]
      }
    }
    return out
  }

  function run() {
    stopTimers()
    paused = false
    element.dataset.veyraTextMotion = String(config.mode)

    if (isReduced() || typeof requestAnimationFrame !== 'function') {
      element.textContent = config.mode === 'numeric-roll' ? '12,840 ops/s' : originalText
      config.onTelemetry?.({ mode: config.mode, progress: 100, state: 'reduced-motion' })
      return
    }

    const duration = Math.max(180, Number(config.durationMs ?? TEXT_SCRAMBLE_DEFAULTS.durationMs))
    const speed = Math.max(16, Number(config.speedMs ?? TEXT_SCRAMBLE_DEFAULTS.speedMs))
    startTime = performance.now()
    lastTick = 0

    const step = now => {
      if (paused) return
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      if (now - lastTick >= speed || progress >= 1) {
        lastTick = now
        element.textContent = progress >= 1
          ? (config.mode === 'numeric-roll' ? '12,840 ops/s' : originalText)
          : formatFrame(progress)
        config.onTelemetry?.({
          mode: config.mode,
          progress: Math.round(progress * 100),
          state: progress >= 1 ? 'done' : 'running',
        })
      }
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        rafId = 0
        if (config.loop) {
          loopTimer = setTimeout(() => run(), 900)
        }
      }
    }
    rafId = requestAnimationFrame(step)
  }

  run()

  function detach() {
    stopTimers()
    element.textContent = originalText
    delete element.dataset.veyraTextMotion
  }

  detach.updateConfig = nextOptions => {
    const prevMode = config.mode
    config = { ...config, ...nextOptions }
    if (prevMode !== config.mode) run()
  }

  detach.replay = () => run()
  detach.trigger = () => run()

  detach.pause = () => {
    if (paused) return
    paused = true
    pausedAt = performance.now()
    stopTimers()
    config.onTelemetry?.({ mode: config.mode, state: 'paused' })
  }

  detach.play = () => {
    if (!paused) return
    const pausedDuration = performance.now() - pausedAt
    startTime += pausedDuration
    paused = false
    run()
  }

  return detach
}
