/**
 * Shared Capability: interaction-motion.behavior.shelf-scroll
 * Horizontal Snap-Step Scroll (横向吸附步进滚动).
 *
 * Provides smooth stepped horizontal pagination with scroll-snap alignment,
 * optional wheel-to-horizontal translation, boundary telemetry, and clean detach.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const SHELF_SCROLL_DEFAULTS = Object.freeze({
  stepRatio: 0.78,
  snapAlign: 'start',
  gap: 16,
  wheelHorizontal: true,
  disabled: false,
})

export function attachShelfScroll(element, options = {}) {
  let config = { ...SHELF_SCROLL_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    noop.reset = () => {}
    noop.step = () => {}
    return noop
  }

  let dir = 1

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function reportTelemetry() {
    const maxScroll = Math.max(0, element.scrollWidth - element.clientWidth)
    const progress = maxScroll > 0 ? Math.round((element.scrollLeft / maxScroll) * 100) : 0
    const atStart = element.scrollLeft <= 2
    const atEnd = maxScroll <= 2 || element.scrollLeft >= maxScroll - 2
    element.dataset.veyraShelfStart = atStart ? 'true' : 'false'
    element.dataset.veyraShelfEnd = atEnd ? 'true' : 'false'
    config.onTelemetry?.({
      scrollLeft: Math.round(element.scrollLeft),
      progress: `${progress}%`,
      atStart,
      atEnd,
    })
  }

  function applyVars() {
    element.dataset.veyraShelfScroll = 'ready'
    element.style.setProperty('--veyra-shelf-gap', `${Math.max(0, Number(config.gap ?? SHELF_SCROLL_DEFAULTS.gap))}px`)
    element.style.setProperty('--veyra-shelf-snap', String(config.snapAlign || SHELF_SCROLL_DEFAULTS.snapAlign))
    reportTelemetry()
  }

  function stepBy(direction = 1) {
    const ratio = Math.max(0.2, Math.min(1, Number(config.stepRatio ?? SHELF_SCROLL_DEFAULTS.stepRatio)))
    const delta = Math.max(120, element.clientWidth * ratio) * direction
    element.scrollBy({
      left: delta,
      behavior: isReduced() ? 'auto' : 'smooth',
    })
  }

  const onScroll = () => reportTelemetry()
  const onWheel = e => {
    if (!config.wheelHorizontal) return
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && element.scrollWidth > element.clientWidth) {
      e.preventDefault()
      element.scrollLeft += e.deltaY
      reportTelemetry()
    }
  }

  element.addEventListener('scroll', onScroll, { passive: true })
  element.addEventListener('wheel', onWheel, { passive: false })
  applyVars()

  function detach() {
    element.removeEventListener('scroll', onScroll)
    element.removeEventListener('wheel', onWheel)
    delete element.dataset.veyraShelfScroll
    delete element.dataset.veyraShelfStart
    delete element.dataset.veyraShelfEnd
    element.style.removeProperty('--veyra-shelf-gap')
    element.style.removeProperty('--veyra-shelf-snap')
  }

  detach.updateConfig = next => {
    config = { ...config, ...next }
    applyVars()
  }

  detach.step = stepBy

  detach.trigger = () => {
    const maxScroll = Math.max(0, element.scrollWidth - element.clientWidth)
    if (element.scrollLeft >= maxScroll - 4) dir = -1
    else if (element.scrollLeft <= 4) dir = 1
    stepBy(dir)
  }

  detach.reset = () => {
    element.scrollTo({ left: 0, behavior: isReduced() ? 'auto' : 'smooth' })
    dir = 1
  }

  return detach
}
