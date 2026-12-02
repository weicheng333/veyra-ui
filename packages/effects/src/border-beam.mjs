/**
 * Shared Capability: interaction-motion.lighting.border-beam
 * Border Beam (环绕边框流光): autonomous luminous comet beam orbiting continuously
 * along the component border perimeter, independent of pointer coordinates.
 */
import { prefersReducedMotion } from './pointer-track.mjs'

export const BORDER_BEAM_DEFAULTS = Object.freeze({
  color: '#f56a1c',
  secondaryColor: '#ffd4b2',
  durationMs: 3600,
  beamLength: 72,
  borderWidth: 2,
  glowSpread: 10,
  opacity: 0.92,
  direction: 'cw',
  paused: false,
})

export function applyBorderBeamConfig(element, options = {}) {
  let config = { ...BORDER_BEAM_DEFAULTS, ...options }
  if (!element) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    noop.replay = () => {}
    return noop
  }

  function isReduced() {
    return Boolean(config.forceReducedMotion) || prefersReducedMotion()
  }

  function applyVars() {
    const reduced = isReduced()
    element.dataset.veyraBorderBeam = String(config.direction === 'ccw' ? 'ccw' : 'cw')
    element.dataset.veyraBorderBeamState = reduced || config.paused ? 'paused' : 'running'
    element.style.setProperty('--veyra-beam-color', String(config.color ?? BORDER_BEAM_DEFAULTS.color))
    element.style.setProperty('--veyra-beam-secondary', String(config.secondaryColor ?? BORDER_BEAM_DEFAULTS.secondaryColor))
    element.style.setProperty('--veyra-beam-duration', `${Number(config.durationMs ?? BORDER_BEAM_DEFAULTS.durationMs)}ms`)
    element.style.setProperty('--veyra-beam-arc', `${Number(config.beamLength ?? BORDER_BEAM_DEFAULTS.beamLength)}deg`)
    element.style.setProperty('--veyra-beam-width', `${Number(config.borderWidth ?? BORDER_BEAM_DEFAULTS.borderWidth)}px`)
    element.style.setProperty('--veyra-beam-glow', `${Number(config.glowSpread ?? BORDER_BEAM_DEFAULTS.glowSpread)}px`)
    element.style.setProperty('--veyra-beam-opacity', reduced ? '0' : String(config.opacity ?? BORDER_BEAM_DEFAULTS.opacity))
    config.onTelemetry?.({
      direction: config.direction,
      durationMs: Number(config.durationMs),
      beamLength: Number(config.beamLength),
      state: reduced ? 'reduced-motion' : config.paused ? 'paused' : 'running',
    })
  }

  applyVars()

  function detach() {
    delete element.dataset.veyraBorderBeam
    delete element.dataset.veyraBorderBeamState
    for (const prop of [
      '--veyra-beam-color',
      '--veyra-beam-secondary',
      '--veyra-beam-duration',
      '--veyra-beam-arc',
      '--veyra-beam-width',
      '--veyra-beam-glow',
      '--veyra-beam-opacity',
    ]) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyVars()
  }

  detach.pause = () => {
    config.paused = true
    applyVars()
  }

  detach.play = () => {
    config.paused = false
    applyVars()
  }

  detach.replay = () => {
    const dir = config.direction
    delete element.dataset.veyraBorderBeam
    void element.offsetWidth
    config.paused = false
    config.direction = dir
    applyVars()
  }

  return detach
}
