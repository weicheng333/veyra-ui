/**
 * Shared Capability: interaction-motion.scroll.scroll-reveal
 * Container scroll-driven parallax and progressive item reveal.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const SCROLL_REVEAL_DEFAULTS = Object.freeze({
  parallaxDepth: 28,
  distance: 24,
  revealThreshold: 0.15,
  smoothing: 0.22,
  disabled: false,
})

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

export function attachScrollReveal(container, options = {}) {
  let config = { ...SCROLL_REVEAL_DEFAULTS, ...options }
  if (!container || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.replay = () => {}
    noop.reset = () => {}
    return noop
  }

  let currentProgress = 0
  let targetProgress = 0
  let rafId = 0
  let demoRafId = 0

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function getItems() {
    return Array.from(container.querySelectorAll('[data-veyra-scroll-item]'))
  }

  function computeRawProgress() {
    const maxScroll = Math.max(1, container.scrollHeight - container.clientHeight)
    return clamp(container.scrollTop / maxScroll, 0, 1)
  }

  function render(progress) {
    const reduced = isReduced()
    const depth = Number(config.parallaxDepth ?? SCROLL_REVEAL_DEFAULTS.parallaxDepth)
    const dist = Number(config.distance ?? SCROLL_REVEAL_DEFAULTS.distance)
    const threshold = clamp(Number(config.revealThreshold ?? SCROLL_REVEAL_DEFAULTS.revealThreshold), 0.05, 0.8)
    const cRect = container.getBoundingClientRect()

    container.dataset.veyraScrollReveal = 'ready'
    container.style.setProperty('--veyra-scroll-progress', progress.toFixed(3))

    const items = getItems()
    let revealed = 0
    items.forEach((el, idx) => {
      if (reduced) {
        el.style.setProperty('--veyra-scroll-y', '0px')
        el.style.setProperty('--veyra-scroll-opacity', '1')
        el.style.setProperty('--veyra-scroll-scale', '1')
        revealed += 1
        return
      }
      const r = el.getBoundingClientRect()
      const relTop = (r.top - cRect.top) / Math.max(1, cRect.height)
      const visibility = clamp((1 - relTop) / (1 - threshold * 0.5), 0, 1)
      const parallaxOffset = (0.5 - visibility) * depth * (idx % 2 === 0 ? 1 : -0.75)
      const revealOffset = (1 - visibility) * dist
      const opacity = clamp(0.2 + visibility * 0.8, 0.2, 1)
      const scale = 0.94 + visibility * 0.06
      if (visibility >= threshold) revealed += 1
      el.style.setProperty('--veyra-scroll-y', `${(parallaxOffset + revealOffset).toFixed(1)}px`)
      el.style.setProperty('--veyra-scroll-opacity', opacity.toFixed(2))
      el.style.setProperty('--veyra-scroll-scale', scale.toFixed(3))
    })

    config.onTelemetry?.({
      progress: Number((progress * 100).toFixed(0)),
      revealed: `${revealed}/${items.length}`,
      scrollTop: Math.round(container.scrollTop),
    })
  }

  function tick() {
    rafId = 0
    const smooth = clamp(Number(config.smoothing ?? SCROLL_REVEAL_DEFAULTS.smoothing), 0.06, 1)
    currentProgress += (targetProgress - currentProgress) * smooth
    const settled = Math.abs(targetProgress - currentProgress) < 0.002
    if (settled) currentProgress = targetProgress
    render(currentProgress)
    if (!settled && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    }
  }

  function onScroll() {
    targetProgress = computeRawProgress()
    if (isReduced()) {
      currentProgress = targetProgress
      render(currentProgress)
      return
    }
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else if (typeof requestAnimationFrame !== 'function') {
      render(targetProgress)
    }
  }

  container.addEventListener('scroll', onScroll, { passive: true })
  targetProgress = computeRawProgress()
  currentProgress = targetProgress
  render(currentProgress)

  function detach() {
    container.removeEventListener('scroll', onScroll)
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    if (demoRafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(demoRafId)
    delete container.dataset.veyraScrollReveal
    container.style.removeProperty('--veyra-scroll-progress')
    for (const el of getItems()) {
      el.style.removeProperty('--veyra-scroll-y')
      el.style.removeProperty('--veyra-scroll-opacity')
      el.style.removeProperty('--veyra-scroll-scale')
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    render(currentProgress)
  }

  detach.replay = () => {
    if (demoRafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(demoRafId)
    const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight)
    if (maxScroll <= 1 || isReduced() || typeof requestAnimationFrame !== 'function') {
      container.scrollTop = 0
      onScroll()
      return
    }
    const start = performance.now()
    const duration = 1400
    const step = now => {
      const t = clamp((now - start) / duration, 0, 1)
      // Go down then ease slightly back to 0.72 so bottom cards stay in view
      const wave = t < 0.75 ? t / 0.75 : 1 - ((t - 0.75) / 0.25) * 0.25
      container.scrollTop = maxScroll * wave
      onScroll()
      if (t < 1) demoRafId = requestAnimationFrame(step)
      else demoRafId = 0
    }
    demoRafId = requestAnimationFrame(step)
  }

  detach.reset = () => {
    if (demoRafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(demoRafId)
    container.scrollTop = 0
    targetProgress = 0
    currentProgress = 0
    render(0)
  }

  return detach
}
