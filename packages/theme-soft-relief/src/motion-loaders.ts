import type { MotionAttachFn } from '@veyra-ui/core/vue'
import type { CapabilityHandle } from '@veyra-ui/effects'
import { THEME_ALL_PRESETS } from '@veyra-ui/theme-soft-relief/capabilities'
import { resolveSoftReliefPalette } from './theme-color.js'

export function resolveSoftReliefEffectPreset(
  effectId: string,
  host: HTMLElement,
  presets: Record<string, Record<string, unknown>>,
): Record<string, unknown> {
  const palette = resolveSoftReliefPalette(host)
  const capMap: Record<string, string> = {
    'lumen-rim': 'interaction-motion.lighting.lumen-rim',
    'border-beam': 'interaction-motion.lighting.border-beam',
    'scan-light': 'interaction-motion.lighting.scan-light',
    'laser-glow': 'interaction-motion.lighting.laser-glow',
    'pointer-glow': 'interaction-motion.lighting.pointer-glow',
    'press-ripple': 'interaction-motion.micro.press-ripple',
    magnetic: 'interaction-motion.physics.magnetic',
  }
  const base = capMap[effectId] ? { ...(presets[capMap[effectId]] ?? {}) } : {}

  switch (effectId) {
    case 'lumen-rim':
      return {
        ...base,
        glowColor: palette.glowColor,
        coreColor: palette.coreColor,
        themeProgress: palette.themeProgress,
      }
    case 'caret-glow':
      return {
        glowColor: palette.glowColor,
        coreColor: palette.coreColor,
        themeProgress: palette.themeProgress,
      }
    case 'border-beam':
      return {
        ...base,
        color: palette.glowColor,
        secondaryColor: palette.dark ? '#b4bbff' : '#ffe2ad',
      }
    case 'scan-light':
      return {
        ...base,
        lineColor: palette.dark ? '#8d9bff' : '#ff9e12',
        glowColor: palette.dark ? 'rgba(108, 120, 255, 0.55)' : 'rgba(255, 158, 18, 0.45)',
      }
    case 'pointer-glow':
      return {
        ...base,
        color: palette.dark ? '#8d9bff' : '#ff9e12',
        intensity: palette.dark ? 0.24 : 0.16,
      }
    case 'press-ripple':
      return {
        ...base,
        color: palette.glowColor,
      }
    default:
      return base
  }
}

function withClickTrigger(target: HTMLElement, handle: CapabilityHandle): () => void {
  const onClick = () => handle.trigger?.()
  target.addEventListener('click', onClick)
  return () => {
    target.removeEventListener('click', onClick)
    handle()
  }
}

type PresetOverrides = Record<string, unknown> | ((target: HTMLElement, host: HTMLElement) => Record<string, unknown>)

const LOADERS: Record<string, (overrides?: PresetOverrides) => Promise<MotionAttachFn>> = {
  'lumen-rim': async (overrides) => {
    const [{ attachLumenRim }] = await Promise.all([
      import('@veyra-ui/effects/lumen-rim'),
      import('@veyra-ui/effects/lumen-rim.css'),
    ])
    return (target, host) =>
      attachLumenRim(target, {
        ...resolveSoftReliefEffectPreset('lumen-rim', host, THEME_ALL_PRESETS),
        ...(typeof overrides === 'function' ? overrides(target, host) : overrides),
      })
  },
  'caret-glow': async (overrides) => {
    const [{ attachCaretGlow }] = await Promise.all([
      import('@veyra-ui/effects/caret-glow'),
      import('@veyra-ui/effects/caret-glow.css'),
    ])
    return (target, host) =>
      attachCaretGlow(target, {
        ...resolveSoftReliefEffectPreset('caret-glow', host, THEME_ALL_PRESETS),
        ...(typeof overrides === 'function' ? overrides(target, host) : overrides),
      })
  },
  'border-beam': async () => {
    const [{ applyBorderBeamConfig }] = await Promise.all([
      import('@veyra-ui/effects/border-beam'),
      import('@veyra-ui/effects/border-beam.css'),
    ])
    return (target, host) => applyBorderBeamConfig(target, resolveSoftReliefEffectPreset('border-beam', host, THEME_ALL_PRESETS))
  },
  'scan-light': async () => {
    const [{ applyScanLightConfig }] = await Promise.all([
      import('@veyra-ui/effects/scan-light'),
      import('@veyra-ui/effects/scan-light.css'),
    ])
    return (target, host) => applyScanLightConfig(target, resolveSoftReliefEffectPreset('scan-light', host, THEME_ALL_PRESETS))
  },
  'laser-glow': async () => {
    const [{ applyLaserGlowConfig }] = await Promise.all([
      import('@veyra-ui/effects/laser-glow'),
      import('@veyra-ui/effects/laser-glow.css'),
    ])
    return (target, host) => withClickTrigger(
      target,
      applyLaserGlowConfig(target, resolveSoftReliefEffectPreset('laser-glow', host, THEME_ALL_PRESETS)),
    )
  },
  'pointer-glow': async () => {
    const [{ attachPointerGlow }] = await Promise.all([
      import('@veyra-ui/effects/pointer-glow'),
      import('@veyra-ui/effects/pointer-glow.css'),
    ])
    return (target, host) => attachPointerGlow(target, resolveSoftReliefEffectPreset('pointer-glow', host, THEME_ALL_PRESETS))
  },
  'press-ripple': async () => {
    const [{ attachPressRipple }] = await Promise.all([
      import('@veyra-ui/effects/press-ripple'),
      import('@veyra-ui/effects/press-ripple.css'),
    ])
    return (target, host) => attachPressRipple(target, resolveSoftReliefEffectPreset('press-ripple', host, THEME_ALL_PRESETS))
  },
  magnetic: async () => {
    const [{ attachMagnetic }] = await Promise.all([
      import('@veyra-ui/effects/magnetic'),
      import('@veyra-ui/effects/magnetic.css'),
    ])
    return (target, host) => attachMagnetic(target, resolveSoftReliefEffectPreset('magnetic', host, THEME_ALL_PRESETS))
  },
}

export async function loadSoftReliefEffect(
  effectId: string,
  overrides?: PresetOverrides,
): Promise<MotionAttachFn> {
  const loader = LOADERS[effectId]
  if (!loader) return () => undefined
  return loader(overrides)
}

export function resolveSoftReliefLazyPreset(effectId: string, host: HTMLElement): Record<string, unknown> {
  return resolveSoftReliefEffectPreset(effectId, host, THEME_ALL_PRESETS)
}
