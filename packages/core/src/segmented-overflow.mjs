/** Layout behavior, independent of theme motion being enabled or disabled. */
export function attachSegmentedOverflow(root) {
  const viewport = root.querySelector(':scope > .v-segmented__viewport')
  if (!viewport) return () => {}
  let frame = 0
  let lastSelected = null
  const reveal = () => {
    frame = 0
    const selected = viewport.querySelector('.el-segmented__item.is-selected')
    if (!selected) return
    const box = viewport.getBoundingClientRect()
    const item = selected.getBoundingClientRect()
    const delta = item.right - item.left > box.right - box.left ? item.left - box.left
      : item.left < box.left ? item.left - box.left
      : item.right > box.right ? item.right - box.right : 0
    const changed = lastSelected !== selected
    lastSelected = selected
    if (Math.abs(delta) > 1) viewport.scrollBy({
      left: delta,
      behavior: changed && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto',
    })
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(reveal) }
  const resize = new ResizeObserver(schedule)
  resize.observe(viewport)
  const group = viewport.querySelector('.el-segmented__group')
  if (group) resize.observe(group)
  const mutation = new MutationObserver(schedule)
  mutation.observe(viewport, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'checked'] })
  viewport.addEventListener('focusin', schedule)
  schedule()
  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    mutation.disconnect()
    viewport.removeEventListener('focusin', schedule)
  }
}
