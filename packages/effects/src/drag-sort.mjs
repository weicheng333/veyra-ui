/**
 * Shared Capability: interaction-motion.pattern.drag-sort
 * Interactive drag-and-drop & keyboard list reordering with FLIP sibling displacement.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const DRAG_SORT_DEFAULTS = Object.freeze({
  durationMs: 260,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  ghostOpacity: 0.42,
  elevationScale: 1.03,
  disabled: false,
})

export function attachDragSort(container, options = {}) {
  let config = { ...DRAG_SORT_DEFAULTS, ...options }
  if (!container || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    noop.reset = () => {}
    return noop
  }

  let draggedItem = null
  let initialOrder = []

  function getItems() {
    return Array.from(container.querySelectorAll('[data-veyra-sort-item]'))
  }

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function applyStaticVars() {
    container.dataset.veyraDragSort = 'ready'
    container.style.setProperty('--veyra-sort-duration', `${Number(config.durationMs)}ms`)
    container.style.setProperty('--veyra-sort-easing', String(config.easing))
    container.style.setProperty('--veyra-sort-ghost-opacity', String(config.ghostOpacity))
    container.style.setProperty('--veyra-sort-scale', String(config.elevationScale))
    for (const item of getItems()) {
      item.setAttribute('draggable', 'true')
      if (!item.hasAttribute('tabindex')) item.setAttribute('tabindex', '0')
    }
  }

  function emitTelemetry(action = 'idle') {
    const order = getItems().map((el, idx) => el.dataset.veyraSortItem || String(idx + 1))
    config.onTelemetry?.({ action, order: order.join(' → ') })
  }

  function animateReorder(mutate) {
    const items = getItems()
    const firstRects = new Map(items.map(el => [el, el.getBoundingClientRect()]))
    mutate()
    if (isReduced()) return
    const nextItems = getItems()
    for (const el of nextItems) {
      const first = firstRects.get(el)
      if (!first) continue
      const last = el.getBoundingClientRect()
      const dx = first.left - last.left
      const dy = first.top - last.top
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
      el.style.transition = 'none'
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
      void el.offsetWidth
      el.style.transition = `transform ${Number(config.durationMs)}ms ${config.easing}`
      el.style.transform = 'translate3d(0, 0, 0)'
    }
  }

  function onDragStart(e) {
    const item = e.target?.closest?.('[data-veyra-sort-item]')
    if (!item || !container.contains(item)) return
    draggedItem = item
    item.dataset.veyraSortDragging = 'true'
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', item.dataset.veyraSortItem || '')
    }
    emitTelemetry('dragging')
  }

  function onDragOver(e) {
    if (!draggedItem) return
    e.preventDefault()
    const target = e.target?.closest?.('[data-veyra-sort-item]')
    if (!target || target === draggedItem || !container.contains(target)) return
    const rect = target.getBoundingClientRect()
    const after = e.clientY > rect.top + rect.height / 2
    animateReorder(() => {
      if (after) target.after(draggedItem)
      else target.before(draggedItem)
    })
    emitTelemetry('reordered')
  }

  function onDragEnd() {
    if (draggedItem) {
      delete draggedItem.dataset.veyraSortDragging
      draggedItem = null
    }
    emitTelemetry('settled')
  }

  function onKeyDown(e) {
    const item = e.target?.closest?.('[data-veyra-sort-item]')
    if (!item || !container.contains(item)) return
    if (e.key === 'ArrowUp' && item.previousElementSibling) {
      e.preventDefault()
      animateReorder(() => item.previousElementSibling.before(item))
      item.focus()
      emitTelemetry('keyboard-up')
    } else if (e.key === 'ArrowDown' && item.nextElementSibling) {
      e.preventDefault()
      animateReorder(() => item.nextElementSibling.after(item))
      item.focus()
      emitTelemetry('keyboard-down')
    }
  }

  initialOrder = getItems()
  applyStaticVars()
  emitTelemetry('ready')

  container.addEventListener('dragstart', onDragStart)
  container.addEventListener('dragover', onDragOver)
  container.addEventListener('dragend', onDragEnd)
  container.addEventListener('drop', onDragEnd)
  container.addEventListener('keydown', onKeyDown)

  function detach() {
    container.removeEventListener('dragstart', onDragStart)
    container.removeEventListener('dragover', onDragOver)
    container.removeEventListener('dragend', onDragEnd)
    container.removeEventListener('drop', onDragEnd)
    container.removeEventListener('keydown', onKeyDown)
    delete container.dataset.veyraDragSort
    for (const item of getItems()) {
      item.removeAttribute('draggable')
      delete item.dataset.veyraSortDragging
      item.style.removeProperty('transform')
      item.style.removeProperty('transition')
    }
    for (const prop of [
      '--veyra-sort-duration',
      '--veyra-sort-easing',
      '--veyra-sort-ghost-opacity',
      '--veyra-sort-scale',
    ]) {
      container.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyStaticVars()
  }

  detach.trigger = () => {
    const items = getItems()
    if (items.length < 2) return
    const last = items[items.length - 1]
    const first = items[0]
    animateReorder(() => {
      first.before(last)
    })
    emitTelemetry('cycled')
  }

  detach.reset = () => {
    animateReorder(() => {
      for (const el of initialOrder) {
        if (container.contains(el)) container.appendChild(el)
      }
    })
    emitTelemetry('reset')
  }

  return detach
}
