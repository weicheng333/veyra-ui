/**
 * Shared Capability: interaction-motion.micro.goo-indicator
 * A single surface with a continuous contour. The leading and trailing edges
 * move independently so the active capsule stretches and settles as one body.
 *
 * - mountGooIndicator(root, options): low-level; populates `root` and exposes setGeometry()/setSwitching().
 * - attachGooIndicator(container, options): high-level; auto-measures the active item and animates on change.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const GOO_INDICATOR_DEFAULTS = Object.freeze({
  activeSelector:
    '[aria-current]:not([aria-current="false"]), .active, .is-active, .is-current, [aria-selected="true"], [aria-pressed="true"], [aria-checked="true"]',
  surfaceClass: '',
  borderColor: '',
  color: '#f89155',
  gooBlur: 6,
  stretch: 100,
  squash: 3,
  speed: 1,
  glide: 75,
  draggable: false,
  height: 32,
  padX: 14,
  leadMs: 500,
  tailMs: 750,
  holdMs: 900,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  disabled: false,
})


const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
const mix = (a, b, t) => a + (b - a) * t

// Use the browser's timing implementation so CSS easing presets and custom curves
// drive both edges without a second visible element or an extra animation library.
function makeClock(ms, easing) {
  const duration = Math.max(1, ms || 0)
  const effect = new KeyframeEffect(null, [], { duration, fill: 'both' })
  try {
    effect.updateTiming({ easing })
  } catch {
    effect.updateTiming({ easing: GOO_INDICATOR_DEFAULTS.easing })
  }
  const animation = new Animation(effect, document.timeline)
  return {
    duration,
    progress(time) {
      animation.currentTime = Math.min(Math.max(time, 0), duration)
      return effect.getComputedTiming().progress ?? 0
    },
  }
}

export function mountGooIndicator(root, options = {}) {
  let config = { ...GOO_INDICATOR_DEFAULTS, ...options }
  if (!root || config.disabled) {
    const noop = () => {}
    noop.setGeometry = () => {}
    noop.setSwitching = () => {}
    noop.trigger = () => {}
    noop.updateConfig = () => {}
    return noop
  }

  const outline = document.createElement('span')
  outline.className = 'veyra-goo__outline'
  const surface = document.createElement('span')
  surface.className = 'veyra-goo__surface'
  outline.append(surface)
  root.replaceChildren(outline)
  root.setAttribute('data-veyra-goo', '')
  root.setAttribute('aria-hidden', 'true')

  let destination = { left: 0, right: 0 }
  let edges = destination
  let frame = 0
  let holdTimer

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function render() {
    const width = Math.max(0, edges.right - edges.left)
    const height = Math.max(0, Number(config.height) - 4)
    outline.hidden = !width || !height
    outline.style.left = `${edges.left}px`
    outline.style.width = `${width}px`
    outline.style.height = `${height}px`
    surface.style.borderRadius = `${Math.min(height / 2, width / 2)}px`
  }

  function applyConfig() {
    root.style.setProperty('--veyra-goo-color', String(config.color))
    root.style.setProperty('--veyra-goo-border', String(config.borderColor || ''))
    surface.className = ['veyra-goo__surface', config.surfaceClass].filter(Boolean).join(' ')
    if (isReduced()) {
      window.cancelAnimationFrame(frame)
      edges = destination
    }
    render()
  }

  function setGeometry(next, { immediate = false, fromDrag = false } = {}) {
    const left = (Number(next?.left) || 0) + 2
    const target = { left, right: left + Math.max(0, Number(next?.width) - 4 || 0) }
    if (!immediate && target.left === destination.left && target.right === destination.right) return

    window.cancelAnimationFrame(frame)
    const origin = edges
    destination = target
    if (immediate || isReduced() || origin.right <= origin.left || target.right <= target.left) {
      edges = target
      render()
      return
    }

    const rightward = target.left + target.right >= origin.left + origin.right
    const stretch = fromDrag ? 0 : clamp(Number(config.stretch) / 100, 0, 1)
    const speed = clamp(Number(config.speed) || 1, 0.25, 4)
    const grow = makeClock(stretch ? 170 / speed : 1, config.easing)
    const lead = makeClock(Number(config.leadMs) / speed, config.easing)
    const tail = makeClock(Number(config.tailMs) / speed, config.easing)
    const relax = makeClock(150 / speed, config.easing)
    const span = {
      left: mix(target.left, Math.min(origin.left, target.left), stretch),
      right: mix(target.right, Math.max(origin.right, target.right), stretch),
    }
    const amount = Math.min((target.right - target.left) / 4, clamp(Number(config.squash), 0, 12) * clamp(Number(config.gooBlur) / 6, 0, 2))
    const landing = {
      left: target.left + (rightward ? amount : 0),
      right: target.right - (rightward ? 0 : amount),
    }
    const duration = stretch || fromDrag ? Math.max(lead.duration, tail.duration) : lead.duration
    const start = performance.now()

    function tick(now) {
      const time = now - start
      if (isReduced() || time >= grow.duration + duration + (amount ? relax.duration : 0)) {
        edges = target
        render()
        return
      }
      if (time < grow.duration) {
        const p = grow.progress(time)
        edges = { left: mix(origin.left, span.left, p), right: mix(origin.right, span.right, p) }
      } else if (time < grow.duration + duration) {
        const t = time - grow.duration
        const front = lead.progress(t)
        const back = stretch || fromDrag ? tail.progress(t) : front
        const base = stretch ? span : origin
        edges = {
          left: mix(base.left, landing.left, rightward ? back : front),
          right: mix(base.right, landing.right, rightward ? front : back),
        }
      } else {
        const p = relax.progress(time - grow.duration - duration)
        edges = { left: mix(landing.left, target.left, p), right: mix(landing.right, target.right, p) }
      }
      render()
      frame = window.requestAnimationFrame(tick)
    }

    frame = window.requestAnimationFrame(tick)
  }

  function setSwitching(on) {
    window.clearTimeout(holdTimer)
    root.setAttribute('data-switching', on ? 'true' : 'false')
  }

  function trigger() {
    if (isReduced()) return
    setSwitching(true)
    holdTimer = window.setTimeout(() => root.setAttribute('data-switching', 'false'), Number(config.holdMs))
  }

  function detach() {
    window.clearTimeout(holdTimer)
    window.cancelAnimationFrame(frame)
    outline.remove()
    root.removeAttribute('data-veyra-goo')
    root.removeAttribute('data-switching')
    root.removeAttribute('aria-hidden')
    root.style.removeProperty('--veyra-goo-color')
    root.style.removeProperty('--veyra-goo-border')
  }

  detach.setGeometry = setGeometry
  detach.setSwitching = setSwitching
  detach.trigger = trigger
  detach.updateConfig = next => {
    config = { ...config, ...next }
    applyConfig()
  }

  root.setAttribute('data-switching', 'false')
  applyConfig()
  return detach
}

export function attachGooIndicator(container, options = {}) {
  let config = { ...GOO_INDICATOR_DEFAULTS, ...options }
  if (!container || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    noop.update = () => {}
    return noop
  }

  container.setAttribute('data-veyra-goo-host', '')
  const root = document.createElement('span')
  container.prepend(root)
  const indicator = mountGooIndicator(root, config)
  let lastActive = null
  let disposed = false
  let drag = null
  let skipClick = false
  let skipClickTimer
  let landingFromDrag = false
  let frame = 0

  function findActive() {
    const candidates = container.querySelectorAll(config.activeSelector)
    for (const el of candidates) if (!root.contains(el)) return el
    return null
  }

  function measure() {
    if (drag?.live) return
    const active = findActive()
    if (!active) {
      indicator.setGeometry({ left: 0, width: 0 })
      lastActive = null
      return
    }
    // Float geometry relative to the host border box (integer offsets leave ~0.4px error).
    const hostBox = container.getBoundingClientRect()
    let box = active.getBoundingClientRect()
    if (container.scrollWidth > container.clientWidth && getComputedStyle(container).overflowX === 'auto') {
      if (box.left < hostBox.left) container.scrollLeft += box.left - hostBox.left
      else if (box.right > hostBox.right) container.scrollLeft += box.right - hostBox.right
      box = active.getBoundingClientRect()
    }
    if (box.width === 0) {
      indicator.setGeometry({ left: 0, width: 0 })
      return
    }
    const pad = Number(config.padX)
    const offset = hostBox.left + container.clientLeft
    const left = Math.max(0, box.left - offset - pad) + container.scrollLeft
    const right = Math.min(container.clientWidth, box.right - offset + pad) + container.scrollLeft
    if (options.height == null && box.height > 0) {
      const targetHeight = Math.round(Math.min(box.height + 4, Math.max(box.height, hostBox.height - 2)))
      if (Number(config.height) !== targetHeight) {
        config.height = targetHeight
        indicator.updateConfig({ height: targetHeight })
      }
    }
    indicator.setGeometry({ left, width: Math.max(0, right - left) }, { fromDrag: landingFromDrag })
    landingFromDrag = false
    if (lastActive && lastActive !== active) indicator.trigger()
    lastActive = active
  }

  function schedule() {
    if (disposed) return
    window.cancelAnimationFrame(frame)
    frame = window.requestAnimationFrame(measure)
  }

  function pointerDown(event) {
    if (config.disabled || !config.draggable || typeof config.onSelect !== 'function' || drag || event.button !== 0) return
    const active = findActive()
    const pill = root.firstElementChild?.getBoundingClientRect()
    if (!active || !pill) return
    const overThumb = event.clientX >= pill.left && event.clientX <= pill.right
    if (!overThumb && !active.contains(event.target)) return
    const box = container.getBoundingClientRect()
    const slot = active.getBoundingClientRect()
    const pad = Number(config.padX) || 0
    const slotWidth = Math.min(container.clientWidth - 4, slot.width + pad * 2)
    // A new grab during a stretch should carry one segment, not the expanded span.
    const grippingSpan = !overThumb || pill.width > slotWidth + 2
    const left = grippingSpan
      ? Math.max(0, slot.left - box.left - container.clientLeft - pad) + container.scrollLeft
      : pill.left - box.left - container.clientLeft + container.scrollLeft
    const width = grippingSpan ? slotWidth : pill.width
    drag = { id: event.pointerId, x: event.clientX, left, width, live: false, samples: [[event.timeStamp, event.clientX]] }
  }

  function pointerMove(event) {
    if (!drag || drag.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    if (!drag.live) {
      if (Math.abs(dx) < 4) return
      drag.live = true
      try { container.setPointerCapture?.(event.pointerId) } catch { /* pointer already ended */ }
      container.setAttribute('data-rubber-held', '')
    }
    const max = Math.max(0, container.clientWidth - drag.width)
    const desired = drag.left + dx
    const over = Math.max(0, -desired, desired - max)
    const compression = config.forceReducedMotion || prefersReducedMotion() ? 0 : Math.min(drag.width / 3, over * 0.25)
    const left = clamp(desired, 0, max) + (desired > max ? compression : 0)
    indicator.setGeometry({ left: left - 2, width: drag.width - compression + 4 }, { immediate: true })
    drag.samples.push([event.timeStamp, event.clientX])
    drag.samples = drag.samples.filter(([time]) => event.timeStamp - time <= 100).slice(-8)
  }

  function release(event, activate) {
    if (!drag || drag.id !== event.pointerId) return
    const state = drag
    drag = null
    if (!state.live) return
    container.removeAttribute('data-rubber-held')
    window.clearTimeout(skipClickTimer)
    skipClick = activate
    skipClickTimer = window.setTimeout(() => { skipClick = false }, 0)
    landingFromDrag = true
    if (activate) {
      const [start] = state.samples
      const last = state.samples.at(-1)
      const elapsed = last[0] - start[0]
      const velocity = elapsed >= 8 && event.timeStamp - last[0] <= 100 ? clamp((last[1] - start[1]) / elapsed, -2, 2) : 0
      const pill = root.firstElementChild.getBoundingClientRect()
      const projected = (pill.left + pill.right) / 2 + velocity * clamp(Number(config.glide), 0, 100) * 1.65
      const items = Array.from(container.querySelectorAll(config.itemSelector || '[data-rubber-item]')).filter(el => !el.disabled)
      const nearest = items.reduce((best, el) => {
        const box = el.getBoundingClientRect()
        const distance = Math.abs((box.left + box.right) / 2 - projected)
        return !best || distance < best.distance ? { el, distance } : best
      }, null)
      if (nearest) config.onSelect(nearest.el)
    }
    schedule()
  }

  const pointerUp = event => release(event, true)
  const pointerCancel = event => release(event, false)
  const captureClick = event => {
    if (!skipClick) return
    skipClick = false
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  const dragEvents = {
    pointerdown: pointerDown, pointermove: pointerMove, pointerup: pointerUp,
    pointercancel: pointerCancel, lostpointercapture: pointerCancel,
  }
  for (const [type, listener] of Object.entries(dragEvents)) container.addEventListener(type, listener)
  container.addEventListener('click', captureClick, true)

  const mutations = new MutationObserver(records => {
    if (records.every(r => root.contains(r.target) || r.target === root)) return
    schedule()
  })
  mutations.observe(container, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'aria-current', 'aria-selected', 'aria-pressed', 'aria-checked'],
  })
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
  resize?.observe(container)
  window.addEventListener('resize', schedule)
  document.fonts?.ready.then(schedule).catch(() => undefined)
  measure()

  function detach() {
    disposed = true
    window.clearTimeout(skipClickTimer)
    for (const [type, listener] of Object.entries(dragEvents)) container.removeEventListener(type, listener)
    container.removeEventListener('click', captureClick, true)
    container.removeAttribute('data-rubber-held')
    if (drag && container.hasPointerCapture?.(drag.id)) container.releasePointerCapture(drag.id)
    drag = null
    window.cancelAnimationFrame(frame)
    mutations.disconnect()
    resize?.disconnect()
    window.removeEventListener('resize', schedule)
    indicator()
    root.remove()
    container.removeAttribute('data-veyra-goo-host')
  }

  detach.update = measure
  detach.trigger = () => indicator.trigger()
  detach.updateConfig = next => {
    config = { ...config, ...next }
    indicator.updateConfig(next)
    measure()
  }
  return detach
}
