/* Soft Relief Theme Runtime (@veyra-ui/theme-soft-relief/engine)
 * Strictly handles Soft Relief theme-intrinsic visuals ONLY:
 *  - Continuous Light <-> Dark token interpolation (--p / --glow)
 *  - ThemeSwitch sun <-> moon dot-matrix morph ([data-theme-toggle])
 *  - Capability 3x5 dot-matrix numerals (.capability)
 *  - Recessed search input caret focus bar (.input-search / .hero-search)
 *
 * Interactive contour rim lighting is NOT duplicated here — it delegates 100%
 * to the independent @veyra-ui/effects/lumen-rim package (and can be disabled
 * via { interactiveRim: false } for pure static theme rendering).
 */
import { attachLumenRim, createRoundedPerimeter } from '@veyra-ui/effects/lumen-rim'

export function mountSoftReliefLumen(root, options = {}) {
  if (!root || typeof window === 'undefined') {
    return { theme() {}, refresh() {}, destroy() {}, getActiveCount: () => 0, isLive: () => false }
  }
  const enableInteractiveRim = options.interactiveRim !== false
  const cleanups = []

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  const mixc = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
  const mix3 = (a, m, b, t) => (t < 0.5 ? mixc(a, m, t * 2) : mixc(m, b, t * 2 - 1))
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
  const toHex = c =>
    '#' +
    c
      .map(n =>
        clamp(Math.trunc(n), 0, 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let REDUCE = motion.matches
  const onMotionChange = () => { REDUCE = motion.matches }
  motion.addEventListener?.('change', onMotionChange)
  cleanups.push(() => motion.removeEventListener?.('change', onMotionChange))

  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  class Spring {
    constructor(x = 0, k = 260, c = 30) {
      this.x = this.t = x
      this.v = 0
      this.k = k
      this.c = c
    }
    step(dt) {
      if (this.x === this.t && this.v === 0) return false
      if (REDUCE) {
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
  const stepAll = (dt, ...s) => s.reduce((m, x) => x.step(dt) || m, false)

  const GLOWS = [
    [108, 120, 255],
    [236, 226, 255],
    [255, 158, 18],
  ]
  const CORES = [
    [224, 230, 255],
    [255, 255, 255],
    [255, 208, 72],
  ]
  const DOTS = [
    [255, 255, 255],
    [64, 59, 54],
  ]
  const themeTarget = () => (root.hasAttribute('data-theme') ? root : document.documentElement)
  const isLight = () => themeTarget().dataset.theme !== 'dark'
  const T = new Spring(isLight() ? 1 : 0, 95, 15.5)
  let P = T.x
  let GLOW = GLOWS[0]
  let CORE = CORES[0]
  let DOT = DOTS[0]

  const comps = new Set()
  const delegatedRims = new Map()
  const live = new WeakMap()

  function syncDelegatedRimColors() {
    const hex = toHex(GLOW)
    for (const [el, handle] of [...delegatedRims]) {
      if (!el.isConnected) {
        handle()
        delegatedRims.delete(el)
        continue
      }
      handle.updateConfig?.({ glowColor: hex, coreColor: toHex(CORE), themeProgress: P })
    }
  }

  function applyTheme() {
    P = clamp(T.x)
    GLOW = mix3(...GLOWS, P)
    CORE = mix3(...CORES, P)
    DOT = mixc(...DOTS, P)
    root.style.setProperty('--p', P.toFixed(4))
    root.style.setProperty('--glow', GLOW.map(n => n | 0).join(' '))
    syncDelegatedRimColors()
  }

  let raf = 0
  let last = 0
  let redrawAll = true
  const kick = () => {
    if (!raf) {
      last = 0
      raf = requestAnimationFrame(frame)
    }
  }

  function frame(t) {
    const dt = last ? Math.min(0.032, (t - last) / 1000) : 0.016
    last = t
    let busy = T.step(dt)
    const all = busy || redrawAll
    redrawAll = false
    if (all) applyTheme()
    for (const c of [...comps]) {
      if (c.host && !c.host.isConnected) {
        c.destroy?.()
        continue
      }
      const moved = c.update(dt)
      if (moved || all || c.dirty) {
        c.dirty = false
        c.draw()
      }
      busy = busy || moved
      if (!moved && c.idle?.()) c.destroy()
    }
    raf = busy || redrawAll ? requestAnimationFrame(frame) : 0
  }

  const themeObserver = new MutationObserver(() => {
    const to = isLight() ? 1 : 0
    if (T.t !== to) {
      T.t = to
      kick()
    }
  })
  themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  if (root !== document.documentElement) {
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  }
  cleanups.push(() => themeObserver.disconnect())

  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2)
    c.moveTo(x + r, y)
    c.arcTo(x + w, y, x + w, y + h, r)
    c.arcTo(x + w, y + h, x, y + h, r)
    c.arcTo(x, y + h, x, y, r)
    c.arcTo(x, y, x + w, y, r)
    c.closePath()
  }

  const rimU = (fx = 0.5, a = 0.25) => lerp((fx - 0.5) * a, 0.5 - (fx - 0.5) * a, P)

  // Internal Canvas helper strictly for ThemeSwitch knob & Search Field caret bar
  const HALO = [
    [26, 72, 0.9, 11],
    [16, 34, 1, 8],
    [9, 14, 1, 5],
    [5, 5, 1, 3],
  ]
  const OFF = 4000

  class Lit {
    constructor(host, s, M, top) {
      this.host = host
      this.s = s
      this.M = M ?? Math.ceil(96 * s)
      this.dirty = true
      this.cv = document.createElement('canvas')
      this.cv.className = 'lk-fx'
      this.cv.setAttribute('aria-hidden', 'true')
      if (top) this.cv.style.zIndex = '2'
      this.ctx = this.cv.getContext('2d')
      this.hcv = document.createElement('canvas')
      this.hctx = this.hcv.getContext('2d')
      host.appendChild(this.cv)
      this.update = () => false
      this.draw = () => {}
      comps.add(this)
      this.ro = new ResizeObserver(() => {
        this.layout()
        this.poke()
      })
      this.ro.observe(host)
      this.layout()
    }
    destroy() {
      comps.delete(this)
      this.ro.disconnect()
      this.cv.remove()
      this.host.classList.remove('lk-live')
      this.onDestroy?.()
    }
    layout() {
      const { host, M, cv } = this
      this.w = host.offsetWidth
      this.h = host.offsetHeight
      const bLeft = host.clientLeft || 0
      const bTop = host.clientTop || 0
      this.r = parseFloat(getComputedStyle(host).borderTopLeftRadius) || 0
      this.K = Math.min(2, devicePixelRatio || 1)
      this.hcv.width = cv.width = Math.round((this.w + 2 * M) * this.K)
      this.hcv.height = cv.height = Math.round((this.h + 2 * M) * this.K)
      Object.assign(cv.style, {
        left: -M - bLeft + 'px',
        top: -M - bTop + 'px',
        width: this.w + 2 * M + 'px',
        height: this.h + 2 * M + 'px',
        maxWidth: 'none',
        maxHeight: 'none',
      })
    }
    poke() {
      this.dirty = true
      kick()
    }
    rect() {
      return { x: 0, y: 0, w: this.w, h: this.h, r: this.r }
    }
    begin() {
      const { ctx, K, M } = this
      ctx.setTransform(K, 0, 0, K, M * K, M * K)
      ctx.clearRect(-M, -M, this.w + 2 * M, this.h + 2 * M)
      ctx.lineCap = ctx.lineJoin = 'round'
      return ctx
    }
    rim(R, u0, span, power, o = {}) {
      if (power < 0.004 || !this.w) return
      const { ctx, hctx, K, M, s } = this
      const X = -M
      const Y = -M
      const CW = this.w + 2 * M
      const CH = this.h + 2 * M
      const gap = o.gap ?? lerp(2.5, 3.2, P) * Math.max(0.45, s)
      const at = createRoundedPerimeter(R.x - gap, R.y - gap, R.w + 2 * gap, R.h + 2 * gap, R.r + gap)
      const N = 64
      const pts = []
      for (let i = 0; i <= N; i++) pts.push(at(u0 + (i / N - 0.5) * span))
      const [mx, my] = at(u0)
      const gg = power
      const A = a => Math.min(1, a * gg)

      let g = ctx.createRadialGradient(mx, my, 0, mx, my, M)
      g.addColorStop(0, rgba(GLOW, A(lerp(0.26, 0.16, P))))
      g.addColorStop(0.45, rgba(GLOW, A(lerp(0.085, 0.05, P))))
      g.addColorStop(1, rgba(GLOW, 0))
      ctx.fillStyle = g
      ctx.fillRect(mx - M, my - M, 2 * M, 2 * M)

      const wash = o.wash ?? 1
      const wr = 0.9 * Math.sqrt(R.w * R.h)
      ctx.save()
      ctx.beginPath()
      rrect(ctx, R.x, R.y, R.w, R.h, R.r)
      ctx.clip()
      g = ctx.createRadialGradient(mx, my, 0, mx, my, wr)
      g.addColorStop(0, rgba(GLOW, A(lerp(0.46, 0.44, P) * wash)))
      g.addColorStop(0.45, rgba(GLOW, A(lerp(0.16, 0.15, P) * wash)))
      g.addColorStop(1, rgba(GLOW, 0))
      ctx.fillStyle = g
      ctx.fillRect(R.x, R.y, R.w, R.h)
      ctx.restore()

      const haloS = s * lerp(1, 0.66, P)
      hctx.setTransform(K, 0, 0, K, M * K, M * K)
      hctx.clearRect(X, Y, CW, CH)
      hctx.lineCap = hctx.lineJoin = 'round'
      hctx.translate(-OFF, 0)
      hctx.shadowOffsetX = OFF * K
      for (const [lw, blur, a, trim] of HALO) {
        hctx.shadowBlur = blur * haloS * K
        hctx.shadowColor = rgba(GLOW, a)
        hctx.lineWidth = lw * haloS
        hctx.beginPath()
        for (let i = trim; i <= N - trim; i++) hctx.lineTo(pts[i][0], pts[i][1])
        hctx.stroke()
      }

      const comp = (inside, a) => {
        ctx.save()
        ctx.beginPath()
        if (!inside) ctx.rect(X, Y, CW, CH)
        rrect(ctx, R.x, R.y, R.w, R.h, R.r)
        ctx.clip('evenodd')
        for (; a > 0.004; a -= 1) {
          ctx.globalAlpha = Math.min(1, a)
          ctx.drawImage(this.hcv, X, Y, CW, CH)
        }
        ctx.restore()
      }
      comp(false, gg * lerp(1.85, 0.82, P))
      comp(true, gg * lerp(0.35, 0.2, P))

      const fw = clamp(s * lerp(1.15, 0.78, P), lerp(0.5, 0.34, P), 1)
      const fa = Math.min(1, power)
      for (let i = 0; i < N; i++) {
        const w = Math.pow(Math.sin((Math.PI * (i + 0.5)) / N), 0.7)
        ctx.strokeStyle = rgba(CORE, Math.min(1, w * 1.25) * fa)
        ctx.lineWidth = (0.5 + 2.6 * w) * fw
        ctx.beginPath()
        ctx.moveTo(pts[i][0], pts[i][1])
        ctx.lineTo(pts[i + 1][0], pts[i + 1][1])
        ctx.stroke()
      }
    }
  }

  function morph(A, B) {
    A = [...A].sort((p, q) => q.a - p.a)
    B = shuffle([...B])
    const n = Math.max(A.length, B.length)
    const parts = []
    for (let i = 0; i < n; i++) {
      const s = B[i] || { ...(B.length ? B[(rnd() * B.length) | 0] : A[i]), a: 0 }
      const m = A[i] || { x: s.x + (rnd() - 0.5) * 3, y: s.y + (rnd() - 0.5) * 3, a: 0 }
      const ang = rnd() * Math.PI * 2
      parts.push({
        m,
        s,
        dx: Math.cos(ang),
        dy: Math.sin(ang),
        amp: 1.7 + rnd() * 4.3,
        r: rnd(),
        spin: (rnd() - 0.5) * 1.6,
      })
    }
    const xs = parts.map(d => d.m.x)
    const lo = Math.min(...xs)
    const hi = Math.max(...xs)
    for (const d of parts) d.delay = (hi > lo ? (hi - d.m.x) / (hi - lo) : 0) * 0.3 + d.r * 0.12
    return parts
  }

  function drawMorph(ctx, parts, p, ox, oy, cell, sA, sB, cA, cB, K) {
    for (const d of parts) {
      const q = ease(clamp((p - d.delay) / 0.58))
      const arc = Math.sin(Math.PI * q)
      let px = lerp(d.m.x, d.s.x, q) * cell
      let py = lerp(d.m.y, d.s.y, q) * cell
      const rot = d.spin * arc
      const c = Math.cos(rot)
      const s = Math.sin(rot)
      const amp = d.amp * cell * arc
      ;[px, py] = [px * c - py * s + d.dx * amp, px * s + py * c + d.dy * amp]
      const a = lerp(d.m.a, d.s.a, q) * (1 - 0.25 * arc)
      if (a < 0.01) continue
      const size = lerp(sA, sB, q) * (1 - 0.3 * arc)
      let x = ox + px - size / 2
      let y = oy + py - size / 2
      if (q === 0 || q === 1) {
        x = Math.round(x * K) / K
        y = Math.round(y * K) / K
      }
      ctx.fillStyle = rgba(cA === cB ? cA : mixc(cA, cB, q), a)
      ctx.fillRect(x, y, size, size)
    }
  }

  const FONT = {
    0: '111101101101111',
    1: '010110010010111',
    2: '111001111100111',
    3: '111001111001111',
    4: '101101111001001',
    5: '111100111001111',
    6: '111100111101111',
    7: '111001001001001',
    8: '111101111101111',
    9: '111101111001111',
  }

  function moonDots() {
    const out = []
    const cx = -1
    const cy = 1
    for (let j = -9; j <= 9; j++) {
      for (let i = -9; i <= 9; i++) {
        if (Math.hypot(i - cx, j - cy) > 6.5) continue
        const lit = Math.hypot(i - (cx + 3.3), j - (cy - 2.7)) > 5.7
        out.push({ x: i, y: j, a: lit ? 1 : (i + j) & 1 ? 0.26 : 0.11 })
      }
    }
    ;[
      [6, -6, 1],
      [5, -6, 0.4],
      [7, -6, 0.4],
      [6, -7, 0.4],
      [6, -5, 0.4],
      [2, -7, 0.45],
      [7, -2, 0.35],
    ].forEach(([x, y, a]) => out.push({ x, y, a }))
    return out
  }

  function sunDots() {
    const out = []
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        if (Math.abs(i) + Math.abs(j) < 6) out.push({ x: i, y: j, a: 1 })
      }
    }
    for (const d of [6, 7, 8]) {
      for (const [x, y] of [
        [d, 0],
        [-d, 0],
        [0, d],
        [0, -d],
      ])
        out.push({ x, y, a: 0.82 })
    }
    for (const d of [4, 5]) {
      for (const [x, y] of [
        [d, d],
        [-d, d],
        [d, -d],
        [-d, -d],
      ])
        out.push({ x, y, a: 0.82 })
    }
    return out
  }

  function Numerals(cv) {
    const ctx = cv.getContext('2d')
    const me = {
      host: cv,
      dirty: true,
      update: () => false,
      draw() {
        const str = cv.dataset.value || ''
        const sc = +cv.dataset.scale || 2
        const cell = +cv.dataset.cell || 4
        const dot = cell - 1
        const cols = str.length * 4 * sc - sc
        const rows = 5 * sc
        const K = Math.min(2, devicePixelRatio || 1)
        const W = cols * cell
        const H = rows * cell
        if (cv.width !== W * K || cv.height !== H * K) {
          cv.width = W * K
          cv.height = H * K
          cv.style.width = W + 'px'
          cv.style.height = H + 'px'
        }
        ctx.setTransform(K, 0, 0, K, 0, 0)
        ctx.clearRect(0, 0, W, H)
        ;[...str].forEach((ch, n) => {
          const g = FONT[ch]
          if (!g) return
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 3; c++) {
              ctx.fillStyle = rgba(DOT, g[r * 3 + c] === '1' ? 0.92 : 0.07)
              for (let i = 0; i < sc; i++) {
                for (let j = 0; j < sc; j++) {
                  ctx.fillRect((n * 4 * sc + c * sc + i) * cell + 0.5, (r * sc + j) * cell + 0.5, dot, dot)
                }
              }
            }
          }
        })
      },
    }
    comps.add(me)
    return me
  }

  function pointerState(el, lit) {
    const st = { hover: new Spring(0, 260, 30), press: new Spring(0, 700, 50), over: false, focus: false }
    const on = (t, n, f) => {
      t.addEventListener(n, f)
      ;(st.off ||= []).push(() => t.removeEventListener(n, f))
    }
    on(el, 'pointerenter', () => {
      st.over = true
      st.hover.t = 1
      lit.poke()
    })
    on(el, 'pointermove', () => {
      if (!st.over) {
        st.over = true
        st.hover.t = 1
      }
      lit.poke()
    })
    on(el, 'pointerleave', () => {
      st.over = false
      st.hover.t = st.focus ? 1 : 0
      st.press.t = 0
      lit.poke()
    })
    on(el, 'pointerdown', () => {
      st.press.t = 1
      lit.poke()
    })
    const up = () => {
      if (st.press.t) {
        st.press.t = 0
        lit.poke()
      }
    }
    on(window, 'pointerup', up)
    on(window, 'pointercancel', up)
    on(el, 'focusin', event => {
      if (event.target.matches(':focus-visible')) {
        st.focus = true
        st.hover.t = 1
        lit.poke()
      }
    })
    on(el, 'focusout', () => {
      st.focus = false
      if (!st.over) st.hover.t = 0
      lit.poke()
    })
    lit.onDestroy = () => st.off.forEach(f => f())
    return st
  }

  // Search Input Caret Focus Bar (internal part of Margin .input-search / .hero-search)
  function Field(label) {
    const input = label.querySelector('input')
    if (!input) return null
    const lit = new Lit(label, 0.45)
    const focus = new Spring(0, 200, 27)
    const cx = new Spring(0.1, 220, 28)
    const st = pointerState(label, lit)
    const mctx = document.createElement('canvas').getContext('2d')
    const caret = () => {
      if (!label.isConnected) return
      const cs = getComputedStyle(input)
      const active = document.activeElement === input
      let pos = 0
      try {
        pos = active ? (input.selectionEnd ?? input.value.length) : 0
      } catch {
        pos = input.value.length
      }
      mctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const text = input.value.slice(0, pos)
      const x = input.offsetLeft + parseFloat(cs.paddingLeft) + mctx.measureText(text).width - input.scrollLeft
      cx.t = clamp((x - lit.r) / Math.max(1, lit.w - 2 * lit.r))
      focus.t = active ? 1 : 0
      lit.poke()
    }
    const evs = ['input', 'focus', 'blur', 'keyup', 'pointerup', 'select']
    const h = () => requestAnimationFrame(caret)
    evs.forEach(ev => input.addEventListener(ev, h))
    const off = lit.onDestroy
    lit.onDestroy = () => {
      off()
      evs.forEach(ev => input.removeEventListener(ev, h))
      live.delete(label)
    }
    label.classList.add('lk-live')
    const layout = lit.layout.bind(lit)
    lit.layout = () => { layout(); caret() }
    lit.update = dt => stepAll(dt, focus, cx, st.hover)
    lit.idle = () => !st.over && document.activeElement !== input && focus.x < 0.002 && st.hover.x < 0.002
    lit.draw = () => {
      const R = lit.rect()
      const r = Math.min(R.r, R.h / 2)
      const edge = R.w - 2 * r
      const perim = 2 * edge + 2 * (R.h - 2 * r) + 2 * Math.PI * r
      const a = edge / (perim || 1)
      const f = focus.x
      const span = clamp(Math.max(lerp(0.07, 0.1, f), lerp(112, 168, f) / (perim || 1)), 0.07, 0.36)
      lit.begin()
      lit.rim(R, rimU(cx.x, a), span, clamp(0.2 * st.hover.x + 0.9 * f), { gap: 0.5, wash: 0.8 })
    }
    st.over = true
    st.hover.t = 1
    caret()
    return lit
  }

  const FIELD = '.hero-search, .input-search'
  const RIM_PROFILES = [
    ['.button-primary, .hero-submit, .lk-lit, .v-button.el-button--primary:not(.is-text, .is-link, .is-plain, .is-disabled, .is-loading, :disabled)', { haloScale: 0.5, restGlow: 0.55, span: 0.17, wash: 1 }],
    ['.portal-filters .filter.active, .mg-sidebar-item.is-active, .v-catalog-filter--soft-relief .v-catalog-filter__item.is-active', { haloScale: 0.34, restGlow: 0, span: 0.2, wash: 1 }],
    ['.billing-toggle button.active, .mg-lumen-segmented .el-segmented__item.is-selected:not(.is-disabled)', { haloScale: 0.34, restGlow: 0, returnToRest: false, span: 0.2, wash: 1 }],
    ['.billing-toggle button, .mg-lumen-segmented .el-segmented__item:not(.is-disabled)', { haloScale: 0.4, restGlow: 0, returnToRest: false, span: 0.17, wash: 1 }],
    ['.page-number[aria-current=page]', { haloScale: 0.34, restGlow: 0.55, span: 0.2, wash: 1 }],
    ['.portal-card, .capability, .portal-entry, .lk-card', { haloScale: 0.7, restGlow: 0, span: 0.08, wash: 0.45 }],
    ['.button, .shelf-filter, #auth-entry, .filter, .page-number, .lk-raised, .mg-sidebar-item, .v-catalog-filter--soft-relief .v-catalog-filter__item, .v-button:not(.is-text, .is-link, .is-disabled, .is-loading, :disabled)', { haloScale: 0.4, restGlow: 0, span: 0.17, wash: 1 }],
  ]
  const ALL = enableInteractiveRim
    ? RIM_PROFILES.map(k => k[0]).join(', ') + ', ' + FIELD
    : FIELD

  const isScopedOff = el => {
    if (
      el.dataset?.srLumen === 'component' ||
      el.hasAttribute?.('data-veyra-motion-effect') ||
      el.closest?.('[data-sr-lumen="component"], [data-veyra-motion-effect]')
    ) return true
    const offEl = el.closest?.('[data-lk-off]')
    return Boolean(offEl && root.contains(offEl))
  }

  const activeProfiles = new WeakMap()
  const releaseRim = el => {
    delegatedRims.get(el)?.()
    delegatedRims.delete(el)
    activeProfiles.delete(el)
    el.classList.remove('lk-live')
  }
  function wake(e) {
    let el = e.target.closest?.(ALL)
    while (el && root.contains(el) && isScopedOff(el)) {
      el = el.parentElement?.closest?.(ALL)
    }
    if (!el || !root.contains(el) || live.has(el) || delegatedRims.has(el) || el.disabled || el.classList.contains('is-disabled') || el.classList.contains('is-loading')) return
    if (e.type === 'focusin' && !e.target.matches(':focus-visible') && !el.matches(FIELD)) return
    if (e.pointerType === 'touch') return
    if (el.matches(FIELD)) {
      const f = Field(el)
      if (f) live.set(el, f)
      return
    }
    if (!enableInteractiveRim) return
    const match = RIM_PROFILES.find(k => el.matches(k[0]))
    if (match) {
      const handle = attachLumenRim(el, {
        ...match[1],
        intensity: 1,
        glowColor: toHex(GLOW),
        coreColor: toHex(CORE),
        themeProgress: P,
        initialFocus: e.type === 'focusin',
        onIdle: () => releaseRim(el),
        initialPoint: e.clientX != null ? { clientX: e.clientX, clientY: e.clientY } : undefined,
      })
      if (match[1].restGlow) el.classList.add('lk-live')
      delegatedRims.set(el, handle)
      activeProfiles.set(el, match)
    }
  }
  root.addEventListener('pointerover', wake, { passive: true })
  root.addEventListener('focusin', wake)
  cleanups.push(() => {
    root.removeEventListener('pointerover', wake)
    root.removeEventListener('focusin', wake)
  })

  function ThemeSwitch(btn) {
    if (btn.dataset.lkSwitch) return
    btn.dataset.lkSwitch = '1'
    btn.classList.add('lk-switch')
    btn.setAttribute('role', 'switch')
    const knob = document.createElement('span')
    knob.className = 'lk-knob'
    knob.setAttribute('aria-hidden', 'true')
    btn.appendChild(knob)
    const lit = new Lit(btn, 0.32, 30, true)
    const st = pointerState(btn, lit)
    const parts = morph(moonDots(), sunDots())
    lit.update = dt => stepAll(dt, st.hover, st.press) || T.x !== T.t
    lit.draw = () => {
      const W = lit.w
      const H = lit.h
      const PAD = 4
      const KN = H - 2 * PAD
      const x = T.x
      const speed = Math.min(1, Math.abs(T.v) / 4.5)
      const kw = KN + 6 * speed + 3 * st.press.x
      const kx = clamp(lerp(PAD + KN / 2, W - PAD - KN / 2, x) - kw / 2, 2, W - 2 - kw)
      knob.style.width = kw + 'px'
      knob.style.transform = `translate3d(${kx}px,0,0)`
      const ctx = lit.begin()
      const cell = KN / 16
      lit.rim(
        { x: kx, y: PAD, w: kw, h: KN, r: KN * 0.3 },
        lerp(lerp(-0.155, 0, st.hover.x), lerp(0.395, 0.43, st.hover.x), clamp(x, -0.06, 1.06)),
        0.25 + 0.11 * speed,
        1,
        { gap: 1.2 },
      )
      drawMorph(ctx, parts, P, kx + kw / 2, PAD + KN / 2, cell, cell * 0.86, cell * 0.78, DOTS[0], DOTS[1], lit.K)
    }
    lit.poke()
  }

  function decorate() {
    for (const el of delegatedRims.keys()) {
      if (!root.contains(el)) releaseRim(el)
    }
    root.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      if (!isScopedOff(btn)) ThemeSwitch(btn)
    })
    root.querySelectorAll('.capability').forEach(card => {
      if (isScopedOff(card)) return
      const src = card.querySelector('.capability-copy > span')
      if (!src) return
      const value = (src.textContent.match(/\d+/) || [''])[0]
      let cv = card.querySelector('canvas.lk-dots')
      if (!value) {
        cv?.remove()
        return
      }
      const small = card.offsetWidth < 300
      if (!cv) {
        cv = document.createElement('canvas')
        cv.className = 'lk-dots'
        cv.setAttribute('aria-hidden', 'true')
        card.appendChild(cv)
        cv._n = Numerals(cv)
      }
      const scale = small ? 1 : 2
      const cell = small ? 5 : 4
      if (cv.dataset.value !== value || +cv.dataset.scale !== scale) {
        cv.dataset.value = value
        cv.dataset.scale = scale
        cv.dataset.cell = cell
        cv._n.dirty = true
        kick()
      }
    })
  }

  let queued = 0
  const schedule = () => {
    if (!queued)
      queued = requestAnimationFrame(() => {
        queued = 0
        decorate()
      })
  }
  decorate()
  // Sync profile config cleanly in-place when Vue toggles .active / aria-current
  // WITHOUT tearing down the active canvas or interrupting click flash springs.
  const domObserver = new MutationObserver(records => {
    for (const record of records) {
      if (record.type !== 'attributes') {
        schedule()
        continue
      }
      const el = record.target
      if (!delegatedRims.has(el)) continue
      const nextMatch = RIM_PROFILES.find(([selector]) => el.matches(selector))
      if (!nextMatch) {
        releaseRim(el)
        continue
      }
      if (activeProfiles.get(el) !== nextMatch) {
        activeProfiles.set(el, nextMatch)
        delegatedRims.get(el)?.updateConfig?.(nextMatch[1])
        if (nextMatch[1].restGlow) el.classList.add('lk-live')
        else el.classList.remove('lk-live')
      }
    }
  })
  domObserver.observe(root, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ['class', 'aria-current'],
  })
  cleanups.push(() => domObserver.disconnect())

  const onResize = () => {
    for (const c of comps) c.layout?.()
    redrawAll = true
    schedule()
    kick()
  }
  window.addEventListener('resize', onResize)
  cleanups.push(() => window.removeEventListener('resize', onResize))

  applyTheme()
  kick()
  return {
    theme(p) {
      T.x = T.t = p
      T.v = 0
      redrawAll = true
      kick()
    },
    refresh: schedule,
    getActiveCount: () => comps.size + delegatedRims.size,
    isLive: el => live.has(el) || delegatedRims.has(el),
    destroy() {
      if (raf) cancelAnimationFrame(raf)
      if (queued) cancelAnimationFrame(queued)
      for (const c of [...comps]) c.destroy?.()
      comps.clear()
      for (const [el, handle] of delegatedRims) {
        handle()
        el.classList.remove('lk-live')
      }
      delegatedRims.clear()
      for (const fn of cleanups) fn()
    },
  }
}

export const mountMarginLumen = mountSoftReliefLumen
