/**
 * Shared Capability: interaction-motion.lighting.lumen-rim
 * Physical Contour Lumen Rim (交互轮廓流光).
 *
 * Extracted from Margin / Lumen's signature Canvas physical rim lighting engine:
 * - Parameterizes the exact rounded-rectangle perimeter u in [0, 1) so the light arc
 *   glides seamlessly around rounded corners without edge-snapping discontinuities.
 * - Driven by 4-substep second-order damped springs (perimeter position, hover bloom,
 *   press compression intensification, and click flash pulse).
 * - Renders 4 optical layers onto an unclipped Retina canvas:
 *   1. Outer ambient radial aura
 *   2. Clipped interior surface diffuse radial wash
 *   3. 4-pass offscreen Gaussian shadow halo composited inside & outside via evenodd clip
 *   4. Tapered luminous core filament
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const LUMEN_RIM_DEFAULTS = Object.freeze({
  glowColor: '#ff9e12',
  intensity: 0.96,
  span: 0.2,
  haloScale: 0.52,
  wash: 0.78,
  restGlow: 0.36,
  returnToRest: true,
  stiffness: 150,
  damping: 21,
  clickFlash: true,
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

function rgba(rgb, alpha) {
  return `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${clamp(alpha, 0, 1)})`
}

function deriveCoreRgb(glowRgb) {
  return [
    Math.round(lerp(glowRgb[0], 255, 0.68)),
    Math.round(lerp(glowRgb[1], 255, 0.72)),
    Math.round(lerp(glowRgb[2], 255, 0.68)),
  ]
}

class RimSpring {
  constructor(x = 0, k = 150, c = 21) {
    this.x = x
    this.t = x
    this.v = 0
    this.k = k
    this.c = c
  }

  step(dt, instant = false) {
    if (this.x === this.t && this.v === 0) return false
    if (instant) {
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

  aim(u) {
    let d = (u - this.t) % 1
    if (d > 0.5) d -= 1
    if (d < -0.5) d += 1
    this.t += d
  }
}

export function createRoundedPerimeter(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  const sx = w - 2 * r
  const sy = h - 2 * r
  const q = (Math.PI * r) / 2
  const segs = [sx / 2, q, sy, q, sx, q, sy, q, sx / 2]
  const total = segs.reduce((acc, item) => acc + item, 0) || 1
  return u => {
    let d = (((u % 1) + 1) % 1) * total
    let k = 0
    while (k < 8 && d > segs[k]) d -= segs[k++]
    const a = r ? d / r : 0
    switch (k) {
      case 0:
        return [x + w / 2 + d, y + h]
      case 1:
        return [x + w - r + Math.sin(a) * r, y + h - r + Math.cos(a) * r]
      case 2:
        return [x + w, y + h - r - d]
      case 3:
        return [x + w - r + Math.cos(a) * r, y + r - Math.sin(a) * r]
      case 4:
        return [x + w - r - d, y]
      case 5:
        return [x + r - Math.sin(a) * r, y + r - Math.cos(a) * r]
      case 6:
        return [x, y + r + d]
      case 7:
        return [x + r - Math.cos(a) * r, y + h - r + Math.sin(a) * r]
      default:
        return [x + r + d, y + h]
    }
  }
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function nearestPerimeterTurn(rect, px, py) {
  const at = createRoundedPerimeter(rect.x, rect.y, rect.w, rect.h, rect.r)
  const samples = 120
  let best = 0
  let bestDist = Infinity
  for (let i = 0; i < samples; i++) {
    const [x, y] = at(i / samples)
    const d = (x - px) ** 2 + (y - py) ** 2
    if (d < bestDist) {
      bestDist = d
      best = i
    }
  }
  return best / samples
}

export function attachLumenRim(element, options = {}) {
  let config = { ...LUMEN_RIM_DEFAULTS, ...options }
  if (!element || config.disabled || typeof document === 'undefined') {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pulse = () => {}
    noop.trigger = () => {}
    return noop
  }

  element.dataset.veyraLumenRim = 'ready'

  const cv = document.createElement('canvas')
  cv.className = 'veyra-lumen-rim-canvas'
  cv.setAttribute('aria-hidden', 'true')
  const ctx = cv.getContext('2d')
  const hcv = document.createElement('canvas')
  const hctx = hcv.getContext('2d')
  const canvasHost = options.canvasHost ?? element
  canvasHost.appendChild(cv)

  let w = 0
  let h = 0
  let r = 0
  let dpr = 1
  let margin = 56
  let rafId = 0
  let lastTime = 0
  let over = false
  let focused = false
  let dirty = true

  const restTurn = () => (config.themeProgress ?? 1) / 2
  const uSpring = new RimSpring(restTurn(), Number(config.stiffness ?? 150), Number(config.damping ?? 21))
  const hoverSpring = new RimSpring(0, 260, 30)
  const pressSpring = new RimSpring(0, 700, 50)
  const flashSpring = new RimSpring(0, 70, 15)

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function layout() {
    const s = clamp(Number(config.haloScale ?? LUMEN_RIM_DEFAULTS.haloScale), 0.25, 0.9)
    margin = Math.ceil(96 * s)
    w = element.offsetWidth
    h = element.offsetHeight
    const bLeft = element.clientLeft || 0
    const bTop = element.clientTop || 0
    const cs = typeof getComputedStyle === 'function' ? getComputedStyle(element) : null
    r = cs ? Number.parseFloat(cs.borderTopLeftRadius) || 0 : 16
    dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1
    const cw = Math.max(1, Math.round((w + 2 * margin) * dpr))
    const ch = Math.max(1, Math.round((h + 2 * margin) * dpr))
    if (cv.width !== cw || cv.height !== ch) {
      cv.width = cw
      cv.height = ch
      hcv.width = cw
      hcv.height = ch
    }
    const itemRect = canvasHost !== element ? element.getBoundingClientRect() : null
    const hostRect = canvasHost !== element ? canvasHost.getBoundingClientRect() : null
    const x = itemRect ? itemRect.left - hostRect.left - canvasHost.clientLeft : -bLeft
    const y = itemRect ? itemRect.top - hostRect.top - canvasHost.clientTop : -bTop
    const viewportRect = options.canvasViewport?.getBoundingClientRect()
    Object.assign(cv.style, {
      position: 'absolute',
      zIndex: '-1',
      pointerEvents: 'none',
      left: `${x - margin}px`,
      top: `${y - margin}px`,
      width: `${w + 2 * margin}px`,
      height: `${h + 2 * margin}px`,
      visibility: viewportRect && itemRect && (itemRect.right <= viewportRect.left || itemRect.left >= viewportRect.right) ? 'hidden' : 'visible',
      maxWidth: 'none',
      maxHeight: 'none',
    })
    dirty = true
  }

  function draw() {
    if (!ctx || !hctx || !w || !h) return
    ctx.setTransform(dpr, 0, 0, dpr, margin * dpr, margin * dpr)
    ctx.clearRect(-margin, -margin, w + 2 * margin, h + 2 * margin)

    if (isReduced()) {
      element.dataset.veyraLumenRim = 'ready'
      return
    }

    const intensity = clamp(Number(config.intensity ?? LUMEN_RIM_DEFAULTS.intensity), 0.1, 1.5)
    const restGlow = clamp(Number(config.restGlow ?? LUMEN_RIM_DEFAULTS.restGlow), 0, 0.85)
    const baseSpan = clamp(Number(config.span ?? LUMEN_RIM_DEFAULTS.span), 0.06, 0.48)
    const s = clamp(Number(config.haloScale ?? LUMEN_RIM_DEFAULTS.haloScale), 0.25, 0.9)
    const washStrength = clamp(Number(config.wash ?? LUMEN_RIM_DEFAULTS.wash), 0, 1.4) * (1 + 0.35 * pressSpring.x)

    const hv = hoverSpring.x
    const fl = Math.max(0, flashSpring.x)
    const power = (lerp(restGlow, 1, hv) + 0.5 * fl) * intensity
    const span = lerp(baseSpan, baseSpan * 1.25, hv) + 0.3 * fl

    element.dataset.veyraLumenRim = hv > 0.05 || fl > 0.05 ? 'active' : 'ready'
    if (power < 0.004) return

    const glowRgb = parseColorRgb(config.glowColor)
    const coreRgb = config.coreColor ? parseColorRgb(config.coreColor) : deriveCoreRgb(glowRgb)
    const light = config.themeProgress ?? 1
    const X = -margin
    const Y = -margin
    const CW = w + 2 * margin
    const CH = h + 2 * margin
    const gap = lerp(2.5, 3.2, light) * Math.max(0.45, s)
    const at = createRoundedPerimeter(-gap, -gap, w + 2 * gap, h + 2 * gap, r + gap)
    const N = 64
    const pts = []
    for (let i = 0; i <= N; i++) {
      pts.push(at(uSpring.x + (i / N - 0.5) * span))
    }
    const [mx, my] = at(uSpring.x)
    const A = a => Math.min(1, a * power)

    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // 1. Outer ambient radial aura
    let grad = ctx.createRadialGradient(mx, my, 0, mx, my, margin)
    grad.addColorStop(0, rgba(glowRgb, A(lerp(0.26, 0.16, light))))
    grad.addColorStop(0.45, rgba(glowRgb, A(lerp(0.085, 0.05, light))))
    grad.addColorStop(1, rgba(glowRgb, 0))
    ctx.fillStyle = grad
    ctx.fillRect(mx - margin, my - margin, 2 * margin, 2 * margin)

    // 2. Clipped interior diffuse surface wash
    if (washStrength > 0.01) {
      const wr = 0.9 * Math.sqrt(w * h)
      ctx.save()
      ctx.beginPath()
      traceRoundedRect(ctx, 0, 0, w, h, r)
      ctx.clip()
      grad = ctx.createRadialGradient(mx, my, 0, mx, my, wr)
      grad.addColorStop(0, rgba(glowRgb, A(lerp(0.46, 0.44, light) * washStrength)))
      grad.addColorStop(0.45, rgba(glowRgb, A(lerp(0.16, 0.15, light) * washStrength)))
      grad.addColorStop(1, rgba(glowRgb, 0))
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }

    // 3. 4-pass offscreen Gaussian shadow halo
    const haloScale = s * lerp(1, 0.66, light)
    hctx.setTransform(dpr, 0, 0, dpr, margin * dpr, margin * dpr)
    hctx.clearRect(X, Y, CW, CH)
    hctx.lineCap = 'round'
    hctx.lineJoin = 'round'
    hctx.translate(-OFFSCREEN_SHIFT, 0)
    hctx.shadowOffsetX = OFFSCREEN_SHIFT * dpr
    for (const [lw, blur, alpha, trim] of HALO_PASSES) {
      hctx.shadowBlur = blur * haloScale * dpr
      hctx.shadowColor = rgba(glowRgb, alpha)
      hctx.lineWidth = lw * haloScale
      hctx.beginPath()
      for (let i = trim; i <= N - trim; i++) {
        if (i === trim) hctx.moveTo(pts[i][0], pts[i][1])
        else hctx.lineTo(pts[i][0], pts[i][1])
      }
      hctx.stroke()
    }

    const compositeHalo = (inside, amount) => {
      ctx.save()
      ctx.beginPath()
      if (!inside) ctx.rect(X, Y, CW, CH)
      traceRoundedRect(ctx, 0, 0, w, h, r)
      ctx.clip('evenodd')
      for (let rem = amount; rem > 0.004; rem -= 1) {
        ctx.globalAlpha = Math.min(1, rem)
        ctx.drawImage(hcv, X, Y, CW, CH)
      }
      ctx.restore()
    }
    compositeHalo(false, power * lerp(1.85, 0.82, light))
    compositeHalo(true, power * lerp(0.35, 0.2, light))

    // 4. Tapered core luminous filament
    const fw = clamp(s * lerp(1.15, 0.78, light), lerp(0.5, 0.34, light), 1)
    const fa = Math.min(1, power)
    for (let i = 0; i < N; i++) {
      const weight = Math.pow(Math.sin((Math.PI * (i + 0.5)) / N), 0.7)
      ctx.strokeStyle = rgba(coreRgb, Math.min(1, weight * 1.25) * fa)
      ctx.lineWidth = (0.5 + 2.6 * weight) * fw
      ctx.beginPath()
      ctx.moveTo(pts[i][0], pts[i][1])
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1])
      ctx.stroke()
    }

    config.onTelemetry?.({
      active: hv > 0.05,
      turn: Number((((uSpring.x % 1) + 1) % 1).toFixed(2)),
      power: Number(power.toFixed(2)),
      span: Number(span.toFixed(2)),
    })
  }

  function tick(now) {
    rafId = 0
    const dt = lastTime ? Math.min(0.032, (now - lastTime) / 1000) : 0.016
    lastTime = now
    const instant = isReduced()
    if (!over && config.returnToRest !== false) {
      uSpring.aim(restTurn())
    }
    uSpring.k = Number(config.stiffness ?? LUMEN_RIM_DEFAULTS.stiffness)
    uSpring.c = Number(config.damping ?? LUMEN_RIM_DEFAULTS.damping)

    const moved = [hoverSpring, pressSpring, flashSpring, uSpring]
      .reduce((moving, spring) => spring.step(dt, instant) || moving, false)

    if (moved || dirty) {
      dirty = false
      draw()
    }
    if (moved && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else {
      lastTime = 0
      if (!over && !focused) config.onIdle?.()
    }
  }

  function kick() {
    dirty = true
    if (!rafId && typeof requestAnimationFrame === 'function') {
      lastTime = 0
      rafId = requestAnimationFrame(tick)
    } else if (typeof requestAnimationFrame !== 'function') {
      draw()
    }
  }

  function trackPointer(e) {
    if (!w || !h) layout()
    const b = element.getBoundingClientRect()
    const px = ((e.clientX - b.left) * w) / (b.width || 1)
    const py = ((e.clientY - b.top) * h) / (b.height || 1)
    const turn = nearestPerimeterTurn({ x: 0, y: 0, w, h, r }, px, py)
    uSpring.aim(turn)
  }

  const pointerHost =
    typeof HTMLElement !== 'undefined' && config.trackContainer instanceof HTMLElement
      ? config.trackContainer
      : element

  const onEnter = e => {
    if (e.pointerType === 'touch') return
    over = true
    hoverSpring.t = 1
    trackPointer(e)
    kick()
  }
  const onMove = e => {
    if (e.pointerType === 'touch') return
    if (!over) {
      over = true
      hoverSpring.t = 1
    }
    trackPointer(e)
    kick()
  }
  const onLeave = () => {
    over = false
    hoverSpring.t = focused ? 1 : 0
    pressSpring.t = 0
    kick()
  }
  const onDown = () => {
    focused = false
    pressSpring.t = 1
    kick()
  }
  const onUp = () => {
    if (pressSpring.t) {
      pressSpring.t = 0
      kick()
    }
  }
  const onClick = () => {
    if (config.clickFlash !== false) {
      flashSpring.x = 1
      flashSpring.t = 0
      kick()
    }
  }
  const onFocusIn = e => {
    if (e.target?.matches?.(':focus-visible')) {
      focused = true
      hoverSpring.t = 1
      kick()
    }
  }
  const onFocusOut = () => {
    focused = false
    if (!over) hoverSpring.t = 0
    kick()
  }

  pointerHost.addEventListener('pointerenter', onEnter)
  pointerHost.addEventListener('pointermove', onMove)
  pointerHost.addEventListener('pointerleave', onLeave)
  element.addEventListener('pointerdown', onDown)
  element.addEventListener('click', onClick)
  element.addEventListener('focusin', onFocusIn)
  element.addEventListener('focusout', onFocusOut)
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  const ro =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          layout()
          kick()
        })
      : null
  ro?.observe(element)

  layout()
  if (config.initialPoint && typeof config.initialPoint.clientX === 'number') {
    over = true
    hoverSpring.t = 1
    trackPointer(config.initialPoint)
  }
  if (config.initialFocus) {
    focused = true
    hoverSpring.t = 1
  }
  kick()

  const onHostScroll = () => { layout(); kick() }
  if (canvasHost !== element) canvasHost.addEventListener('scroll', onHostScroll, true)

  function detach() {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    ro?.disconnect()
    if (canvasHost !== element) canvasHost.removeEventListener('scroll', onHostScroll, true)
    pointerHost.removeEventListener('pointerenter', onEnter)
    pointerHost.removeEventListener('pointermove', onMove)
    pointerHost.removeEventListener('pointerleave', onLeave)
    element.removeEventListener('pointerdown', onDown)
    element.removeEventListener('click', onClick)
    element.removeEventListener('focusin', onFocusIn)
    element.removeEventListener('focusout', onFocusOut)
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
    cv.remove()
    delete element.dataset.veyraLumenRim
  }

  detach.updateConfig = next => {
    const sizeChanged = next && ('haloScale' in next) && Number(next.haloScale) !== Number(config.haloScale)
    config = { ...config, ...next }
    if (sizeChanged || canvasHost !== element || !w || !h) layout()
    else dirty = true
    kick()
  }

  detach.pulse = () => {
    hoverSpring.x = Math.max(hoverSpring.x, 0.95)
    flashSpring.x = 1
    flashSpring.t = 0
    kick()
  }

  detach.trigger = detach.pulse

  return detach
}
