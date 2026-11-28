/**
 * Shared Capability: interaction-motion.lighting.scan-light
 * Configurable directional scan light with play/pause/replay & loop control.
 */
export const SCAN_LIGHT_DEFAULTS = Object.freeze({
  durationMs: 3400,
  direction: 'vertical',
  beamSize: 1,
  opacity: 0.9,
  insetPercent: 8,
  lineColor: '#e9a77c',
  glowColor: '#e98b51',
  loop: true,
})

export function applyScanLightConfig(element, options = {}) {
  let config = { ...SCAN_LIGHT_DEFAULTS, ...options }
  if (!element) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.pause = () => {}
    noop.play = () => {}
    noop.replay = () => {}
    return noop
  }

  function applyVars() {
    element.dataset.veyraScan = config.direction
    element.dataset.veyraScanState = config.paused ? 'paused' : 'running'
    element.style.setProperty('--veyra-scan-duration', `${config.durationMs}ms`)
    element.style.setProperty('--veyra-scan-beam-size', `${config.beamSize}px`)
    element.style.setProperty('--veyra-scan-opacity', String(config.opacity))
    element.style.setProperty('--veyra-scan-inset', `${config.insetPercent}%`)
    element.style.setProperty('--veyra-scan-line', config.lineColor)
    element.style.setProperty('--veyra-scan-glow', config.glowColor)
    element.style.setProperty('--veyra-scan-iteration', config.loop ? 'infinite' : '1')
  }

  applyVars()

  function detach() {
    delete element.dataset.veyraScan
    delete element.dataset.veyraScanState
    for (const prop of [
      '--veyra-scan-duration',
      '--veyra-scan-beam-size',
      '--veyra-scan-opacity',
      '--veyra-scan-inset',
      '--veyra-scan-line',
      '--veyra-scan-glow',
      '--veyra-scan-iteration',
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
    element.dataset.veyraScanState = 'paused'
  }

  detach.play = () => {
    config.paused = false
    element.dataset.veyraScanState = 'running'
  }

  detach.replay = () => {
    const dir = config.direction
    delete element.dataset.veyraScan
    void element.offsetWidth
    config.paused = false
    element.dataset.veyraScan = dir
    element.dataset.veyraScanState = 'running'
  }

  return detach
}
