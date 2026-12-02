import { createRoundedPerimeter } from '@veyra-ui/effects/lumen-rim'
import { resolveSoftReliefPalette } from './theme-color.js'

const HALO: ReadonlyArray<[number, number, number, number]> = [
  [26, 72, 0.9, 11],
  [16, 34, 1, 8],
  [9, 14, 1, 5],
  [5, 5, 1, 3],
]
const OFF = 4000
const GLOWS: ReadonlyArray<[number, number, number]> = [
  [108, 120, 255],
  [236, 226, 255],
  [255, 158, 18],
]
const CORES: ReadonlyArray<[number, number, number]> = [
  [224, 230, 255],
  [255, 255, 255],
  [255, 208, 72],
]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mixc = (a: ReadonlyArray<number>, b: ReadonlyArray<number>, t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
]
const mix3 = (
  a: ReadonlyArray<number>,
  m: ReadonlyArray<number>,
  b: ReadonlyArray<number>,
  t: number,
) => (t < 0.5 ? mixc(a, m, t * 2) : mixc(m, b, t * 2 - 1))
const rgba = (c: ReadonlyArray<number>, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`

class Spring {
  x: number
  t: number
  v = 0
  k: number
  c: number

  constructor(x = 0, k = 260, c = 30) {
    this.x = this.t = x
    this.k = k
    this.c = c
  }

  step(dt: number, reduce: boolean): boolean {
    if (this.x === this.t && this.v === 0) return false
    if (reduce) {
      this.x = this.t
      this.v = 0
      return true
    }
    for (let i = 0; i < 4; i++) {
      const h = dt / 4
      this.v += (this.k * (this.t - this.x) - this.c * this.v) * h
      this.x += this.v * h
    }
    if (Math.abs(this.t - this.x) < 4e-4 && Math.abs(this.v) < 4e-3) {
      this.x = this.t
      this.v = 0
    }
    return true
  }
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function isFieldDisabled(host: HTMLElement, input: HTMLInputElement): boolean {
  return input.disabled || host.classList.contains('is-disabled') || Boolean(host.closest('.is-disabled'))
}

/**
 * Specialized Soft Relief caret-tracking lumen focus field.
 * Mounted lazily inside VInput's recessed `.el-input__wrapper` well on hover/focus
 * and torn down automatically when idle or unmounted.
 */
export function attachSoftReliefCaretField(host: HTMLElement, input: HTMLInputElement): () => void {
  if (typeof window === 'undefined') return () => {}

  const scale = 0.45
  const margin = Math.ceil(96 * scale)
  const motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  let reduce = Boolean(motion?.matches)

  const themeSpring = new Spring(resolveSoftReliefPalette(host).themeProgress, 95, 15.5)
  const focusSpring = new Spring(0, 200, 27)
  const cxSpring = new Spring(0.1, 220, 28)
  const hoverSpring = new Spring(0, 260, 30)

  let over = false
  let focused = document.activeElement === input
  let active = false
  let disposed = false
  let raf = 0
  let last = 0
  let dirty = true
  let w = 0
  let h = 0
  let r = 0
  let dpr = 1

  let cv: HTMLCanvasElement | null = null
  let ctx: CanvasRenderingContext2D | null = null
  let hcv: HTMLCanvasElement | null = null
  let hctx: CanvasRenderingContext2D | null = null
  let ro: ResizeObserver | null = null
  const measureCtx = document.createElement('canvas').getContext('2d')

  const onMotionChange = () => {
    reduce = Boolean(motion?.matches)
    if (active) kick()
  }
  motion?.addEventListener?.('change', onMotionChange)

  function rimU(fx = 0.5, a = 0.25) {
    const p = clamp(themeSpring.x)
    return lerp((fx - 0.5) * a, 0.5 - (fx - 0.5) * a, p)
  }

  function layout() {
    if (!cv || !hcv) return
    w = host.offsetWidth
    h = host.offsetHeight
    const bLeft = host.clientLeft || 0
    const bTop = host.clientTop || 0
    r = Number.parseFloat(getComputedStyle(host).borderTopLeftRadius) || 0
    dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = hcv.width = Math.max(1, Math.round((w + 2 * margin) * dpr))
    cv.height = hcv.height = Math.max(1, Math.round((h + 2 * margin) * dpr))
    Object.assign(cv.style, {
      left: `${-margin - bLeft}px`,
      top: `${-margin - bTop}px`,
      width: `${w + 2 * margin}px`,
      height: `${h + 2 * margin}px`,
      maxWidth: 'none',
      maxHeight: 'none',
    })
    dirty = true
  }

  function ensureCanvas() {
    if (active || disposed) return
    active = true
    cv = document.createElement('canvas')
    cv.className = 'lk-fx'
    cv.setAttribute('aria-hidden', 'true')
    ctx = cv.getContext('2d')
    hcv = document.createElement('canvas')
    hctx = hcv.getContext('2d')
    host.appendChild(cv)
    host.classList.add('lk-live')
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(() => {
        layout()
        updateCaret()
      })
      ro.observe(host)
    }
    layout()
  }

  function sleepCanvas() {
    if (!active) return
    active = false
    ro?.disconnect()
    ro = null
    cv?.remove()
    cv = null
    ctx = null
    hcv = null
    hctx = null
    host.classList.remove('lk-live')
  }

  function updateCaret() {
    if (!host.isConnected || disposed) return
    const cs = getComputedStyle(input)
    const isInputFocused = document.activeElement === input
    focused = isInputFocused
    let pos = 0
    try {
      pos = isInputFocused ? (input.selectionEnd ?? input.value.length) : 0
    } catch {
      pos = input.value.length
    }
    if (measureCtx) {
      measureCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    }
    const text = input.value.slice(0, pos)
    const hostRect = host.getBoundingClientRect()
    const inputRect = input.getBoundingClientRect()
    const inputLeft = inputRect.left - hostRect.left
    const textWidth = measureCtx ? measureCtx.measureText(text).width : 0
    const x = inputLeft + (Number.parseFloat(cs.paddingLeft) || 0) + textWidth - input.scrollLeft
    cxSpring.t = clamp((x - r) / Math.max(1, w - 2 * r), 0.1, 0.9)
    focusSpring.t = isInputFocused ? 1 : 0
    if (isInputFocused || over) wake()
    else kick()
  }

  function draw() {
    if (!ctx || !hctx || !hcv || !w || !h) return
    ctx.setTransform(dpr, 0, 0, dpr, margin * dpr, margin * dpr)
    ctx.clearRect(-margin, -margin, w + 2 * margin, h + 2 * margin)
    ctx.lineCap = ctx.lineJoin = 'round'

    const f = focusSpring.x
    const power = clamp(0.2 * hoverSpring.x + 0.9 * f)
    if (power < 0.004) return

    const effScale = clamp(h / 88, 0.34, scale)
    const effMargin = Math.ceil(96 * effScale)
    const p = clamp(themeSpring.x)
    const glow = mix3(GLOWS[0], GLOWS[1], GLOWS[2], p)
    const core = mix3(CORES[0], CORES[1], CORES[2], p)
    const rad = Math.min(r, h / 2)
    const edge = w - 2 * rad
    const perim = 2 * edge + 2 * (h - 2 * rad) + 2 * Math.PI * rad
    const a = edge / (perim || 1)
    const span = clamp(Math.max(lerp(0.07, 0.1, f), lerp(112, 168, f) / (perim || 1)), 0.07, 0.36)
    const u0 = rimU(cxSpring.x, a)
    const gap = 0.5
    const at = createRoundedPerimeter(-gap, -gap, w + 2 * gap, h + 2 * gap, r + gap)
    const N = 64
    const pts: Array<[number, number]> = []
    for (let i = 0; i <= N; i++) pts.push(at(u0 + (i / N - 0.5) * span))
    const [mx, my] = at(u0)
    const alpha = (val: number) => Math.min(1, val * power)

    let grad = ctx.createRadialGradient(mx, my, 0, mx, my, effMargin)
    grad.addColorStop(0, rgba(glow, alpha(0.26)))
    grad.addColorStop(0.45, rgba(glow, alpha(0.085)))
    grad.addColorStop(1, rgba(glow, 0))
    ctx.fillStyle = grad
    ctx.fillRect(mx - effMargin, my - effMargin, 2 * effMargin, 2 * effMargin)

    const wash = 0.8
    const wr = 0.9 * Math.sqrt(w * h)
    ctx.save()
    ctx.beginPath()
    roundedRect(ctx, 0, 0, w, h, r)
    ctx.clip()
    grad = ctx.createRadialGradient(mx, my, 0, mx, my, wr)
    grad.addColorStop(0, rgba(glow, alpha(lerp(0.46, 0.72, p) * wash)))
    grad.addColorStop(0.45, rgba(glow, alpha(lerp(0.16, 0.3, p) * wash)))
    grad.addColorStop(1, rgba(glow, 0))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.restore()

    const cw = w + 2 * margin
    const ch = h + 2 * margin
    hctx.setTransform(dpr, 0, 0, dpr, margin * dpr, margin * dpr)
    hctx.clearRect(-margin, -margin, cw, ch)
    hctx.lineCap = hctx.lineJoin = 'round'
    hctx.translate(-OFF, 0)
    hctx.shadowOffsetX = OFF * dpr
    for (const [lw, blur, haloAlpha, trim] of HALO) {
      hctx.shadowBlur = blur * effScale * dpr
      hctx.shadowColor = rgba(glow, haloAlpha)
      hctx.lineWidth = lw * effScale
      hctx.beginPath()
      for (let i = trim; i <= N - trim; i++) hctx.lineTo(pts[i][0], pts[i][1])
      hctx.stroke()
    }

    const composite = (inside: boolean, strength: number) => {
      if (!ctx || !hctx || !hcv) return
      ctx.save()
      ctx.beginPath()
      if (!inside) ctx.rect(-margin, -margin, cw, ch)
      roundedRect(ctx, 0, 0, w, h, r)
      ctx.clip('evenodd')
      for (let rem = strength; rem > 0.004; rem -= 1) {
        ctx.globalAlpha = Math.min(1, rem)
        ctx.drawImage(hcv, -margin, -margin, cw, ch)
      }
      ctx.restore()
    }
    composite(false, power * (1 + lerp(0.85, 0.15, p)))
    composite(true, power * 0.35)

    const fw = clamp(scale * 1.15, 0.5, 1)
    const fa = Math.min(1, power)
    for (let i = 0; i < N; i++) {
      const weight = Math.pow(Math.sin((Math.PI * (i + 0.5)) / N), 0.7)
      ctx.strokeStyle = rgba(core, Math.min(1, weight * 1.25) * fa)
      ctx.lineWidth = (0.5 + 2.6 * weight) * fw
      ctx.beginPath()
      ctx.moveTo(pts[i][0], pts[i][1])
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1])
      ctx.stroke()
    }
  }

  function frame(t: number) {
    raf = 0
    if (disposed || !host.isConnected) {
      sleepCanvas()
      return
    }
    const dt = last ? Math.min(0.032, (t - last) / 1000) : 0.016
    last = t
    const themeMoved = themeSpring.step(dt, reduce)
    const fieldMoved = [focusSpring, cxSpring, hoverSpring].reduce((m, s) => s.step(dt, reduce) || m, false)
    const moved = themeMoved || fieldMoved
    if (moved || dirty) {
      dirty = false
      draw()
    }
    const idle = !over && document.activeElement !== input && focusSpring.x < 0.002 && hoverSpring.x < 0.002
    if (!moved && idle) {
      last = 0
      sleepCanvas()
      return
    }
    if (moved) {
      raf = requestAnimationFrame(frame)
    } else {
      last = 0
    }
  }

  function kick() {
    dirty = true
    if (!raf && active) {
      last = 0
      raf = requestAnimationFrame(frame)
    }
  }

  function wake() {
    if (disposed || isFieldDisabled(host, input)) return
    themeSpring.t = resolveSoftReliefPalette(host).themeProgress
    ensureCanvas()
    kick()
  }

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || isFieldDisabled(host, input)) return
    over = true
    hoverSpring.t = 1
    wake()
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || isFieldDisabled(host, input)) return
    if (!over) {
      over = true
      hoverSpring.t = 1
    }
    wake()
  }
  const onLeave = () => {
    over = false
    hoverSpring.t = focused ? 1 : 0
    kick()
  }
  const onCaretSchedule = () => {
    requestAnimationFrame(updateCaret)
  }

  host.addEventListener('pointerenter', onEnter)
  host.addEventListener('pointermove', onMove)
  host.addEventListener('pointerleave', onLeave)
  const inputEvents = ['input', 'focus', 'blur', 'keyup', 'pointerup', 'select'] as const
  for (const ev of inputEvents) input.addEventListener(ev, onCaretSchedule)

  const themeRoot = (host.closest?.('[data-theme]') as HTMLElement | null) ?? document.documentElement
  const themeObserver = new MutationObserver(() => {
    themeSpring.t = resolveSoftReliefPalette(host).themeProgress
    if (active) kick()
  })
  themeObserver.observe(themeRoot, { attributes: true, attributeFilter: ['data-theme'] })
  if (themeRoot !== document.documentElement) {
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  }

  if (focused && !isFieldDisabled(host, input)) {
    hoverSpring.t = 1
    updateCaret()
  }

  return () => {
    disposed = true
    if (raf) cancelAnimationFrame(raf)
    motion?.removeEventListener?.('change', onMotionChange)
    themeObserver.disconnect()
    host.removeEventListener('pointerenter', onEnter)
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerleave', onLeave)
    for (const ev of inputEvents) input.removeEventListener(ev, onCaretSchedule)
    sleepCanvas()
  }
}
