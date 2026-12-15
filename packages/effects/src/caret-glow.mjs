/**
 * Shared Effect Entry: @veyra-ui/effects/caret-glow
 * Caret-tracking luminous focus rim for text inputs.
 * Shares perimeter math and reduced-motion detection with lumen-rim while
 * staying theme-agnostic (palette colors & progress are passed via options).
 */
import { createRoundedPerimeter } from './lumen-rim.mjs'
import { prefersReducedMotion } from './pointer-track.mjs'

export const CARET_GLOW_DEFAULTS = Object.freeze({
  glowColor: '#ff9e12',
  coreColor: '',
  themeProgress: 1,
  intensity: 1,
  wash: 0.8,
  scale: 0.45,
  disabled: false,
})

const HALO_PASSES = [
  [26, 72, 0.9, 11],
  [16, 34, 1, 8],
  [9, 14, 1, 5],
  [5, 5, 1, 3],
]
const OFFSCREEN_SHIFT = 4000

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const lerp = (a, b, t) => a + (b - a) * t

function parseColorRgb(input, fallback = [255, 158, 18]) {
  if (typeof input !== 'string') return fallback
  const s = input.trim()
  if (s.startsWith('#')) {
    const hex = s.slice(1)
    if (hex.length === 3) {
      return [
        Number.parseInt(hex[0] + hex[0], 16) || 0,
        Number.parseInt(hex[1] + hex[1], 16) || 0,
        Number.parseInt(hex[2] + hex[2], 16) || 0,
      ]
    }
    if (hex.length >= 6) {
      return [
        Number.parseInt(hex.slice(0, 2), 16) || 0,
        Number.parseInt(hex.slice(2, 4), 16) || 0,
        Number.parseInt(hex.slice(4, 6), 16) || 0,
      ]
    }
  }
  const m = s.match(/(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)/)
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])]
  return fallback
}

function deriveCoreRgb(glowRgb) {
  return [
    Math.round(lerp(glowRgb[0], 255, 0.68)),
    Math.round(lerp(glowRgb[1], 255, 0.72)),
    Math.round(lerp(glowRgb[2], 255, 0.68)),
  ]
}

const rgba = (rgb, a) => `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${clamp(a, 0, 1)})`

class CaretSpring {
  constructor(x = 0, k = 260, c = 30) {
    this.x = x
    this.t = x
    this.v = 0
    this.k = k
    this.c = c
  }

  step(dt, reduce) {
    if (this.x === this.t && this.v === 0) return false
    if (reduce) {
      this.x = this.t
      this.v = 0
      return true
    }
    const h = dt / 4
    for (let i = 0; i < 4; i++) {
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

function traceRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function isFieldDisabled(host, input) {
  return Boolean(
    input.disabled ||
    host.classList.contains('is-disabled') ||
    host.getAttribute('aria-disabled') === 'true' ||
    host.closest?.('.is-disabled'),
  )
}

export function attachCaretGlow(host, options = {}) {
  let config = { ...CARET_GLOW_DEFAULTS, ...options }
  if (typeof window === 'undefined' || !host || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    return noop
  }

  const input =
    config.input ??
    (typeof HTMLInputElement !== 'undefined' && host instanceof HTMLInputElement
      ? host
      : (host?.querySelector?.('input.el-input__inner, input') ?? null))

  if (!input) {
    const noop = () => {}
    noop.updateConfig = () => {}
    return noop
  }

  const motionQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  const isReduced = () => Boolean(config.forceReducedMotion) || prefersReducedMotion()

  const themeSpring = new CaretSpring(clamp(Number(config.themeProgress ?? 1)), 95, 15.5)
  const focusSpring = new CaretSpring(0, 200, 27)
  const cxSpring = new CaretSpring(0.1, 220, 28)
  const hoverSpring = new CaretSpring(0, 260, 30)

  let over = false
  let focused = document.activeElement === input
  let active = false
  let disposed = false
  let raf = 0
  let caretRaf = 0
  let last = 0
  let dirty = true
  let w = 0
  let h = 0
  let r = 0
  let dpr = 1

  let cv = null
  let ctx = null
  let hcv = null
  let hctx = null
  let ro = null
  const measureCtx = document.createElement('canvas').getContext('2d')

  function rimU(fx = 0.5, a = 0.25) {
    const p = clamp(themeSpring.x)
    return lerp((fx - 0.5) * a, 0.5 - (fx - 0.5) * a, p)
  }

  function layout() {
    if (!cv || !hcv) return
    const scale = clamp(Number(config.scale ?? CARET_GLOW_DEFAULTS.scale), 0.28, 0.7)
    const margin = Math.ceil(96 * scale)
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
    cv.className = 'lk-fx veyra-caret-glow-canvas'
    cv.setAttribute('aria-hidden', 'true')
    ctx = cv.getContext('2d')
    hcv = document.createElement('canvas')
    hctx = hcv.getContext('2d')
    host.appendChild(cv)
    host.dataset.veyraCaretGlow = 'active'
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
    if (!disposed) host.dataset.veyraCaretGlow = 'ready'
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
    const scale = clamp(Number(config.scale ?? CARET_GLOW_DEFAULTS.scale), 0.28, 0.7)
    const margin = Math.ceil(96 * scale)
    ctx.setTransform(dpr, 0, 0, dpr, margin * dpr, margin * dpr)
    ctx.clearRect(-margin, -margin, w + 2 * margin, h + 2 * margin)
    ctx.lineCap = ctx.lineJoin = 'round'

    if (isReduced()) {
      host.dataset.veyraCaretGlow = 'ready'
      return
    }

    const f = focusSpring.x
    const intensity = clamp(Number(config.intensity ?? CARET_GLOW_DEFAULTS.intensity), 0.1, 1.5)
    const power = clamp(0.2 * hoverSpring.x + 0.9 * f) * intensity
    if (power < 0.004) return

    const effScale = clamp(h / 88, 0.34, scale)
    const effMargin = Math.ceil(96 * effScale)
    const p = clamp(themeSpring.x)
    const glow = parseColorRgb(config.glowColor)
    const core = config.coreColor ? parseColorRgb(config.coreColor) : deriveCoreRgb(glow)
    const rad = Math.min(r, h / 2)
    const edge = w - 2 * rad
    const perim = 2 * edge + 2 * (h - 2 * rad) + 2 * Math.PI * rad
    const a = edge / (perim || 1)
    const span = clamp(Math.max(lerp(0.07, 0.1, f), lerp(112, 168, f) / (perim || 1)), 0.07, 0.36)
    const u0 = rimU(cxSpring.x, a)
    const gap = 0.5
    const at = createRoundedPerimeter(-gap, -gap, w + 2 * gap, h + 2 * gap, r + gap)
    const N = 64
    const pts = []
    for (let i = 0; i <= N; i++) pts.push(at(u0 + (i / N - 0.5) * span))
    const [mx, my] = at(u0)
    const alpha = val => Math.min(1, val * power)

    let grad = ctx.createRadialGradient(mx, my, 0, mx, my, effMargin)
    grad.addColorStop(0, rgba(glow, alpha(lerp(0.26, 0.16, p))))
    grad.addColorStop(0.45, rgba(glow, alpha(lerp(0.085, 0.05, p))))
    grad.addColorStop(1, rgba(glow, 0))
    ctx.fillStyle = grad
    ctx.fillRect(mx - effMargin, my - effMargin, 2 * effMargin, 2 * effMargin)

    const wash = clamp(Number(config.wash ?? CARET_GLOW_DEFAULTS.wash), 0, 1.4)
    const wr = 0.9 * Math.sqrt(w * h)
    ctx.save()
    ctx.beginPath()
    traceRoundedRect(ctx, 0, 0, w, h, r)
    ctx.clip()
    grad = ctx.createRadialGradient(mx, my, 0, mx, my, wr)
    grad.addColorStop(0, rgba(glow, alpha(lerp(0.46, 0.44, p) * wash)))
    grad.addColorStop(0.45, rgba(glow, alpha(lerp(0.16, 0.15, p) * wash)))
    grad.addColorStop(1, rgba(glow, 0))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.restore()

    const haloScale = effScale * lerp(1, 0.72, p)
    const cw = w + 2 * margin
    const ch = h + 2 * margin
    hctx.setTransform(dpr, 0, 0, dpr, margin * dpr, margin * dpr)
    hctx.clearRect(-margin, -margin, cw, ch)
    hctx.lineCap = hctx.lineJoin = 'round'
    hctx.translate(-OFFSCREEN_SHIFT, 0)
    hctx.shadowOffsetX = OFFSCREEN_SHIFT * dpr
    for (const [lw, blur, haloAlpha, trim] of HALO_PASSES) {
      hctx.shadowBlur = blur * haloScale * dpr
      hctx.shadowColor = rgba(glow, haloAlpha)
      hctx.lineWidth = lw * haloScale
      hctx.beginPath()
      for (let i = trim; i <= N - trim; i++) {
        if (i === trim) hctx.moveTo(pts[i][0], pts[i][1])
        else hctx.lineTo(pts[i][0], pts[i][1])
      }
      hctx.stroke()
    }

    const composite = (inside, strength) => {
      if (!ctx || !hctx || !hcv) return
      ctx.save()
      ctx.beginPath()
      if (!inside) ctx.rect(-margin, -margin, cw, ch)
      traceRoundedRect(ctx, 0, 0, w, h, r)
      ctx.clip('evenodd')
      for (let rem = strength; rem > 0.004; rem -= 1) {
        ctx.globalAlpha = Math.min(1, rem)
        ctx.drawImage(hcv, -margin, -margin, cw, ch)
      }
      ctx.restore()
    }
    composite(false, power * lerp(1.85, 0.88, p))
    composite(true, power * lerp(0.35, 0.2, p))

    const fw = clamp(scale * lerp(1.15, 0.82, p), lerp(0.5, 0.36, p), 1)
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

    config.onTelemetry?.({
      active: f > 0.05 || over,
      caretRatio: Number(cxSpring.x.toFixed(2)),
      power: Number(power.toFixed(2)),
      span: Number(span.toFixed(2)),
    })
  }

  function frame(t) {
    raf = 0
    if (disposed || !host.isConnected) {
      sleepCanvas()
      return
    }
    const reduce = isReduced()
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
    ensureCanvas()
    kick()
  }

  const onMotionChange = () => {
    if (active) kick()
  }
  motionQuery?.addEventListener?.('change', onMotionChange)

  const onEnter = e => {
    if (e.pointerType === 'touch' || isFieldDisabled(host, input)) return
    over = true
    hoverSpring.t = 1
    wake()
  }
  const onMove = e => {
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
    if (disposed || caretRaf) return
    caretRaf = requestAnimationFrame(() => {
      caretRaf = 0
      updateCaret()
    })
  }

  host.dataset.veyraCaretGlow = 'ready'
  host.addEventListener('pointerenter', onEnter)
  host.addEventListener('pointermove', onMove)
  host.addEventListener('pointerleave', onLeave)
  const inputEvents = ['input', 'focus', 'blur', 'keyup', 'pointerup', 'select']
  for (const ev of inputEvents) input.addEventListener(ev, onCaretSchedule)

  if (focused && !isFieldDisabled(host, input)) {
    hoverSpring.t = 1
    updateCaret()
  }

  function detach() {
    disposed = true
    if (raf) cancelAnimationFrame(raf)
    if (caretRaf) cancelAnimationFrame(caretRaf)
    motionQuery?.removeEventListener?.('change', onMotionChange)
    host.removeEventListener('pointerenter', onEnter)
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerleave', onLeave)
    for (const ev of inputEvents) input.removeEventListener(ev, onCaretSchedule)
    sleepCanvas()
    delete host.dataset.veyraCaretGlow
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    if (nextOptions.themeProgress !== undefined) {
      themeSpring.t = clamp(Number(nextOptions.themeProgress))
    }
    if (active) kick()
  }

  return detach
}
