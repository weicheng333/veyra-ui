/**
 * Shared Capability: interaction-motion.lighting.laser-glow
 * Single-pass diagonal highlight sweep on hover/focus or imperative trigger().
 */
export const LASER_GLOW_DEFAULTS = Object.freeze({
  durationMs: 550,
  skewDeg: -18,
  bandWidthPercent: 45,
  highlightColor: '#ffffff',
  opacity: 0.95,
})

export function applyLaserGlowConfig(element, options = {}) {
  let config = { ...LASER_GLOW_DEFAULTS, ...options }
  let resetTimer = 0
  if (!element) {
    const noop = () => {}
    noop.updateConfig = () => {}
    noop.trigger = () => {}
    return noop
  }

  function applyVars() {
    element.dataset.veyraLaser = 'ready'
    element.style.setProperty('--veyra-laser-duration', `${config.durationMs}ms`)
    element.style.setProperty('--veyra-laser-skew', `${config.skewDeg}deg`)
    element.style.setProperty('--veyra-laser-width', `${config.bandWidthPercent}%`)
    element.style.setProperty('--veyra-laser-peak', config.highlightColor)
    element.style.setProperty('--veyra-laser-opacity', String(config.opacity))
  }

  applyVars()

  function detach() {
    if (resetTimer) clearTimeout(resetTimer)
    delete element.dataset.veyraLaser
    delete element.dataset.veyraLaserTriggered
    for (const prop of [
      '--veyra-laser-duration',
      '--veyra-laser-skew',
      '--veyra-laser-width',
      '--veyra-laser-peak',
      '--veyra-laser-opacity',
    ]) {
      element.style.removeProperty(prop)
    }
  }

  detach.updateConfig = nextOptions => {
    config = { ...config, ...nextOptions }
    applyVars()
  }

  detach.trigger = () => {
    delete element.dataset.veyraLaserTriggered
    void element.offsetWidth
    element.dataset.veyraLaserTriggered = 'true'
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      delete element.dataset.veyraLaserTriggered
    }, Number(config.durationMs) + 40)
  }

  return detach
}
