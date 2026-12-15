import type { MotionAttachFn } from '@veyra-ui/core/vue'
import type { CapabilityHandle } from '@veyra-ui/effects'
import { THEME_ALL_PRESETS } from '@veyra-ui/theme-flat-glass/capabilities'

function readFlatGlassAccent(host?: HTMLElement): string {
  if (host && typeof getComputedStyle === 'function') {
    const val = getComputedStyle(host).getPropertyValue('--fg-accent-primary').trim()
    if (val) return val
  }
  return '#f56a1c'
}

export function resolveFlatGlassEffectPreset(
  effectId: string,
  presets: Record<string, Record<string, unknown>>,
  host?: HTMLElement,
): Record<string, unknown> {
  const capMap: Record<string, string> = {
    'lumen-rim': 'interaction-motion.lighting.lumen-rim',
    'border-beam': 'interaction-motion.lighting.border-beam',
    'scan-light': 'interaction-motion.lighting.scan-light',
    'laser-glow': 'interaction-motion.lighting.laser-glow',
    'pointer-glow': 'interaction-motion.lighting.pointer-glow',
    'press-ripple': 'interaction-motion.micro.press-ripple',
    magnetic: 'interaction-motion.physics.magnetic',
  }
  const accent = readFlatGlassAccent(host)
  if (effectId === 'caret-glow') {
    return {
      glowColor: accent,
      coreColor: '#ffd4b2',
      themeProgress: 0,
    }
  }
  const base = capMap[effectId] ? { ...(presets[capMap[effectId]] ?? {}) } : {}
  if (effectId === 'lumen-rim') {
    return { ...base, glowColor: accent, themeProgress: 0 }
  }
  if (effectId === 'border-beam' || effectId === 'press-ripple') {
    return { ...base, color: accent }
  }
  return base
}

type PresetOverrides = Record<string, unknown> | ((target: HTMLElement, host: HTMLElement) => Record<string, unknown>)

function withClickTrigger(target: HTMLElement, handle: CapabilityHandle): () => void {
  const onClick = () => handle.trigger?.()
  target.addEventListener('click', onClick)
  return () => {
    target.removeEventListener('click', onClick)
    handle()
  }
}

const LOADERS: Record<string, (overrides?: PresetOverrides) => Promise<MotionAttachFn>> = {
  'lumen-rim': async (overrides) => {
    const [{ attachLumenRim }] = await Promise.all([
      import('@veyra-ui/effects/lumen-rim'),
      import('@veyra-ui/effects/lumen-rim.css'),
    ])
    return (target, host) =>
      attachLumenRim(target, {
        ...resolveFlatGlassEffectPreset('lumen-rim', THEME_ALL_PRESETS, host),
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
        ...resolveFlatGlassEffectPreset('caret-glow', THEME_ALL_PRESETS, host),
        ...(typeof overrides === 'function' ? overrides(target, host) : overrides),
      })
  },
  'border-beam': async () => {
    const [{ applyBorderBeamConfig }] = await Promise.all([
      import('@veyra-ui/effects/border-beam'),
      import('@veyra-ui/effects/border-beam.css'),
    ])
    return (target, host) => applyBorderBeamConfig(target, resolveFlatGlassEffectPreset('border-beam', THEME_ALL_PRESETS, host))
  },
  'scan-light': async () => {
    const [{ applyScanLightConfig }] = await Promise.all([
      import('@veyra-ui/effects/scan-light'),
      import('@veyra-ui/effects/scan-light.css'),
    ])
    return (target, host) => applyScanLightConfig(target, resolveFlatGlassEffectPreset('scan-light', THEME_ALL_PRESETS, host))
  },
  'laser-glow': async () => {
    const [{ applyLaserGlowConfig }] = await Promise.all([
      import('@veyra-ui/effects/laser-glow'),
      import('@veyra-ui/effects/laser-glow.css'),
    ])
    return (target, host) => withClickTrigger(
      target,
      applyLaserGlowConfig(target, resolveFlatGlassEffectPreset('laser-glow', THEME_ALL_PRESETS, host)),
    )
  },
  'pointer-glow': async () => {
    const [{ attachPointerGlow }] = await Promise.all([
      import('@veyra-ui/effects/pointer-glow'),
      import('@veyra-ui/effects/pointer-glow.css'),
    ])
    return (target, host) => attachPointerGlow(target, resolveFlatGlassEffectPreset('pointer-glow', THEME_ALL_PRESETS, host))
  },
  'press-ripple': async () => {
    const [{ attachPressRipple }] = await Promise.all([
      import('@veyra-ui/effects/press-ripple'),
      import('@veyra-ui/effects/press-ripple.css'),
    ])
    return (target, host) => attachPressRipple(target, resolveFlatGlassEffectPreset('press-ripple', THEME_ALL_PRESETS, host))
  },
  magnetic: async () => {
    const [{ attachMagnetic }] = await Promise.all([
      import('@veyra-ui/effects/magnetic'),
      import('@veyra-ui/effects/magnetic.css'),
    ])
    return (target, host) => attachMagnetic(target, resolveFlatGlassEffectPreset('magnetic', THEME_ALL_PRESETS, host))
  },
}

export async function loadFlatGlassEffect(
  effectId: string,
  overrides?: PresetOverrides,
): Promise<MotionAttachFn> {
  const loader = LOADERS[effectId]
  if (!loader) return () => undefined
  return loader(overrides)
}
