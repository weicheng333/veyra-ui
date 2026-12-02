/**
 * Shared Capability: interaction-motion.behavior.edge-snap-drag
 * Pointer drag with container boundary clamping and magnetic edge snapping.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const EDGE_SNAP_DRAG_DEFAULTS = Object.freeze({
  axis: 'both',
  snapThreshold: 44,
  edgePadding: 12,
  returnDurationMs: 280,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  disabled: false,
})

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

export function attachEdgeSnapDrag(element, options = {}) {
  let config = { ...EDGE_SNAP_DRAG_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.reset = () => {}
    noop.pulse = () => {}
    return noop
  }

  let dragging = false
  let pointerId = null
  let startClientX = 0
  let startClientY = 0
  let originX = 0
  let originY = 0
  let x = 0
  let y = 0
  let snappedEdge = 'center'

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function applyVars(animate = false) {
    element.dataset.veyraDragSnap = dragging ? 'dragging' : 'ready'
    element.dataset.veyraDragSnapped = snappedEdge
    element.style.setProperty('--veyra-drag-x', `${x.toFixed(1)}px`)
    element.style.setProperty('--veyra-drag-y', `${y.toFixed(1)}px`)
    element.style.setProperty(
      '--veyra-drag-transition',
      animate && !isReduced()
        ? `transform ${Number(config.returnDurationMs)}ms ${config.easing}`
        : 'none',
    )
    config.onTelemetry?.({
      dragging,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      snappedEdge,
    })
  }

  function getBounds() {
    const parent = element.parentElement
    if (!parent) return { minX: -120, maxX: 120, minY: -60, maxY: 60 }
    const pRect = parent.getBoundingClientRect()
    const eRect = element.getBoundingClientRect()
    const pad = Number(config.edgePadding ?? EDGE_SNAP_DRAG_DEFAULTS.edgePadding)
    const halfX = Math.max(0, (pRect.width - eRect.width) / 2 - pad)
    const halfY = Math.max(0, (pRect.height - eRect.height) / 2 - pad)
    return { minX: -halfX, maxX: halfX, minY: -halfY, maxY: halfY }
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    dragging = true
    pointerId = e.pointerId
    startClientX = e.clientX
    startClientY = e.clientY
    originX = x
    originY = y
    snappedEdge = 'free'
    try {
      element.setPointerCapture?.(pointerId)
    } catch {
      // ignore synthetic events
    }
    applyVars(false)
  }

  function onPointerMove(e) {
    if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return
    const bounds = getBounds()
    const dx = e.clientX - startClientX
    const dy = e.clientY - startClientY
    if (config.axis !== 'y') x = clamp(originX + dx, bounds.minX, bounds.maxX)
    if (config.axis !== 'x') y = clamp(originY + dy, bounds.minY, bounds.maxY)
    applyVars(false)
  }

  function onPointerUp(e) {
    if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) return
    dragging = false
    try {
      element.releasePointerCapture?.(pointerId)
    } catch {
      // ignore
    }
    pointerId = null

    const bounds = getBounds()
    const threshold = Number(config.snapThreshold ?? EDGE_SNAP_DRAG_DEFAULTS.snapThreshold)
    const edges = []

    if (config.axis !== 'y') {
      if (Math.abs(x - bounds.minX) <= threshold) {
        x = bounds.minX
        edges.push('left')
      } else if (Math.abs(bounds.maxX - x) <= threshold) {
        x = bounds.maxX
        edges.push('right')
      }
    }
    if (config.axis !== 'x') {
      if (Math.abs(y - bounds.minY) <= threshold) {
        y = bounds.minY
        edges.push('top')
      } else if (Math.abs(bounds.maxY - y) <= threshold) {
        y = bounds.maxY
        edges.push('bottom')
      }
    }
    snappedEdge = edges.length ? edges.join('+') : 'free'
    applyVars(true)
  }

  applyVars(false)
  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerup', onPointerUp)
  element.addEventListener('pointercancel', onPointerUp)

  function detach() {
    element.removeEventListener('pointerdown', onPointerDown)
    element.removeEventListener('pointermove', onPointerMove)
    element.removeEventListener('pointerup', onPointerUp)
    element.removeEventListener('pointercancel', onPointerUp)
    delete element.dataset.veyraDragSnap
    delete element.dataset.veyraDragSnapped
    for (const prop of ['--veyra-drag-x', '--veyra-drag-y', '--veyra-drag-transition']) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyVars(false)
  }

  detach.reset = () => {
    dragging = false
    x = 0
    y = 0
    snappedEdge = 'center'
    applyVars(true)
  }

  detach.pulse = () => {
    const bounds = getBounds()
    if (snappedEdge === 'right' || snappedEdge === 'bottom') {
      x = config.axis === 'y' ? 0 : bounds.minX
      y = config.axis === 'x' ? 0 : bounds.minY
      snappedEdge = config.axis === 'y' ? 'top' : 'left'
    } else {
      x = config.axis === 'y' ? 0 : bounds.maxX
      y = config.axis === 'x' ? 0 : bounds.maxY
      snappedEdge = config.axis === 'y' ? 'bottom' : 'right'
    }
    applyVars(true)
  }

  return detach
}
