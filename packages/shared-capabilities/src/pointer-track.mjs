/**
 * Shared Capability: interaction-motion.behavior.pointer-track
 * Framework-agnostic normalized pointer coordinate tracker.
 */

export const POINTER_TRACK_DEFAULTS = Object.freeze({
  clamp: true,
  ignoreTouch: true,
})

export function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function attachPointerTrack(element, options = {}) {
  const config = { ...POINTER_TRACK_DEFAULTS, ...options }
  if (!element || typeof element.addEventListener !== 'function') {
    return () => {}
  }

  let active = false

  function compute(event) {
    const rect = element.getBoundingClientRect()
    const width = Math.max(rect.width, 1)
    const height = Math.max(rect.height, 1)
    const rawX = event.clientX - rect.left
    const rawY = event.clientY - rect.top
    const nx = ((rawX / width) - 0.5) * 2
    const ny = ((rawY / height) - 0.5) * 2
    return {
      x: config.clamp ? Math.max(0, Math.min(width, rawX)) : rawX,
      y: config.clamp ? Math.max(0, Math.min(height, rawY)) : rawY,
      nx: config.clamp ? Math.max(-1, Math.min(1, nx)) : nx,
      ny: config.clamp ? Math.max(-1, Math.min(1, ny)) : ny,
      width,
      height,
      active,
    }
  }

  function onPointerEnter(event) {
    if (config.ignoreTouch && event.pointerType === 'touch') return
    active = true
    const state = compute(event)
    config.onEnter?.(state, event)
    config.onMove?.(state, event)
  }

  function onPointerMove(event) {
    if (config.ignoreTouch && event.pointerType === 'touch') return
    active = true
    config.onMove?.(compute(event), event)
  }

  function onPointerLeave(event) {
    if (!active) return
    active = false
    config.onLeave?.({ x: 0, y: 0, nx: 0, ny: 0, width: 0, height: 0, active: false }, event)
  }

  element.addEventListener('pointerenter', onPointerEnter)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerleave', onPointerLeave)
  element.addEventListener('pointercancel', onPointerLeave)

  return () => {
    element.removeEventListener('pointerenter', onPointerEnter)
    element.removeEventListener('pointermove', onPointerMove)
    element.removeEventListener('pointerleave', onPointerLeave)
    element.removeEventListener('pointercancel', onPointerLeave)
  }
}
