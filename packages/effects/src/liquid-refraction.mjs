/**
 * Shared Capability: interaction-motion.material.liquid-refraction
 * Dynamic optical liquid refraction & specular caustic distortion driven by
 * pointer coordinates and procedural SVG feTurbulence / feDisplacementMap.
 * (Distinct from static glass/liquid-glass surface recipes in materials/.)
 */
import { attachPointerTrack, prefersReducedMotion } from './pointer-track.mjs'

export const LIQUID_REFRACTION_DEFAULTS = Object.freeze({
  refractionStrength: 14,
  frequency: 0.024,
  speed: 0.8,
  followSpeed: 0.2,
  causticOpacity: 0.32,
  disabled: false,
})

let filterSeq = 0

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

export function attachLiquidRefraction(element, options = {}) {
  let config = { ...LIQUID_REFRACTION_DEFAULTS, ...options }
  if (!element || config.disabled) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    noop.pulse = () => {}
    return noop
  }

  const filterId = `veyra-refract-${++filterSeq}`
  const svgNS = 'http://www.w3.org/2000/svg'
  let svgEl = null
  let turbEl = null
  let dispEl = null
  let rafId = 0
  let paused = false
  let phase = 0
  let currentX = 50
  let currentY = 50
  let targetX = 50
  let targetY = 50
  let pointerBoost = 0

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  if (typeof document !== 'undefined') {
    svgEl = document.createElementNS(svgNS, 'svg')
    svgEl.setAttribute('aria-hidden', 'true')
    svgEl.setAttribute('data-veyra-refract-svg', filterId)
    svgEl.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;'
    const defs = document.createElementNS(svgNS, 'defs')
    const filter = document.createElementNS(svgNS, 'filter')
    filter.setAttribute('id', filterId)
    filter.setAttribute('x', '-10%')
    filter.setAttribute('y', '-10%')
    filter.setAttribute('width', '120%')
    filter.setAttribute('height', '120%')

    turbEl = document.createElementNS(svgNS, 'feTurbulence')
    turbEl.setAttribute('type', 'fractalNoise')
    turbEl.setAttribute('numOctaves', '2')
    turbEl.setAttribute('seed', '3')
    turbEl.setAttribute('result', 'noise')

    dispEl = document.createElementNS(svgNS, 'feDisplacementMap')
    dispEl.setAttribute('in', 'SourceGraphic')
    dispEl.setAttribute('in2', 'noise')
    dispEl.setAttribute('xChannelSelector', 'R')
    dispEl.setAttribute('yChannelSelector', 'G')

    filter.appendChild(turbEl)
    filter.appendChild(dispEl)
    defs.appendChild(filter)
    svgEl.appendChild(defs)
    element.appendChild(svgEl)
  }

  function applyVars() {
    const reduced = isReduced()
    element.dataset.veyraRefraction = reduced ? 'reduced' : 'active'
    element.style.setProperty('--veyra-refract-x', `${currentX.toFixed(1)}%`)
    element.style.setProperty('--veyra-refract-y', `${currentY.toFixed(1)}%`)
    element.style.setProperty('--veyra-refract-opacity', reduced ? '0' : String(config.causticOpacity))
    element.style.setProperty('--veyra-refract-filter', reduced ? 'none' : `url(#${filterId})`)
    const baseFreq = clamp(Number(config.frequency ?? LIQUID_REFRACTION_DEFAULTS.frequency), 0.005, 0.08)
    const scale = reduced ? 0 : Number(config.refractionStrength ?? LIQUID_REFRACTION_DEFAULTS.refractionStrength) * (1 + pointerBoost * 0.45)
    if (turbEl) {
      const fx = clamp(baseFreq + Math.sin(phase) * 0.004, 0.004, 0.09)
      const fy = clamp(baseFreq * 1.15 + Math.cos(phase * 0.85) * 0.004, 0.004, 0.09)
      turbEl.setAttribute('baseFrequency', `${fx.toFixed(4)} ${fy.toFixed(4)}`)
    }
    if (dispEl) {
      dispEl.setAttribute('scale', scale.toFixed(1))
    }
  }

  function tick() {
    rafId = 0
    if (paused || isReduced()) {
      applyVars()
      return
    }
    const follow = clamp(Number(config.followSpeed ?? LIQUID_REFRACTION_DEFAULTS.followSpeed), 0.05, 1)
    const spd = clamp(Number(config.speed ?? LIQUID_REFRACTION_DEFAULTS.speed), 0.1, 3)
    phase += 0.025 * spd
    currentX += (targetX - currentX) * follow
    currentY += (targetY - currentY) * follow
    pointerBoost *= 0.94
    applyVars()
    config.onTelemetry?.({
      scale: Number((Number(config.refractionStrength) * (1 + pointerBoost * 0.45)).toFixed(1)),
      freq: Number(config.frequency),
      caustic: `${Math.round(currentX)}%, ${Math.round(currentY)}%`,
    })
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    }
  }

  function startLoop() {
    if (!rafId && !paused && !isReduced() && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    }
  }

  const detachTrack = attachPointerTrack(element, {
    onMove({ nx, ny }) {
      targetX = clamp((nx + 1) * 50, 5, 95)
      targetY = clamp((ny + 1) * 50, 5, 95)
      pointerBoost = 1
    },
    onLeave() {
      targetX = 50
      targetY = 50
    },
  })

  applyVars()
  startLoop()

  function detach() {
    detachTrack()
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    svgEl?.remove()
    delete element.dataset.veyraRefraction
    for (const prop of [
      '--veyra-refract-x',
      '--veyra-refract-y',
      '--veyra-refract-opacity',
      '--veyra-refract-filter',
    ]) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyVars()
    startLoop()
  }

  detach.pause = () => {
    paused = true
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    rafId = 0
  }

  detach.play = () => {
    paused = false
    startLoop()
  }

  detach.pulse = () => {
    pointerBoost = 1.6
    targetX = currentX < 50 ? 78 : 22
    targetY = currentY < 50 ? 70 : 30
    startLoop()
  }

  return detach
}
