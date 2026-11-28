export interface PointerTrackState {
  x: number
  y: number
  nx: number
  ny: number
  width: number
  height: number
  active: boolean
}

export interface CapabilityHandle {
  (): void
  updateConfig?: (next: Record<string, unknown>) => void
  pulse?: () => void
  trigger?: () => void
  pause?: () => void
  play?: () => void
  replay?: () => void
  reset?: () => void
}

export interface PointerTrackOptions {
  throttleRaf?: boolean
  resetOnLeave?: boolean
  forceReducedMotion?: boolean
  onMove?: (state: PointerTrackState) => void
  onLeave?: (state: PointerTrackState) => void
}

export interface MagneticOptions {
  range?: number
  strength?: number
  maxOffset?: number
  stiffness?: number
  damping?: number
  scaleOnActive?: number
  forceReducedMotion?: boolean
  onTelemetry?: (data: Record<string, number | string | boolean>) => void
}

export interface SpringOptions {
  mass?: number
  stiffness?: number
  damping?: number
  initialVelocity?: number
  travelDistance?: number
  forceReducedMotion?: boolean
  onTelemetry?: (data: Record<string, number | string | boolean>) => void
}

export interface PointerGlowOptions {
  color?: string
  radius?: number
  intensity?: number
  spread?: number
  followSpeed?: number
  blendMode?: string
  forceReducedMotion?: boolean
  onTelemetry?: (data: Record<string, number | string | boolean>) => void
}

export interface ScanLightOptions {
  direction?: 'vertical' | 'horizontal' | string
  durationMs?: number
  beamSize?: number
  opacity?: number
  insetPercent?: number
  lineColor?: string
  glowColor?: string
  loop?: boolean
  forceReducedMotion?: boolean
  onTelemetry?: (data: Record<string, number | string | boolean>) => void
}

export interface LaserGlowOptions {
  durationMs?: number
  skewDeg?: number
  bandWidthPercent?: number
  highlightColor?: string
  opacity?: number
  forceReducedMotion?: boolean
  onTelemetry?: (data: Record<string, number | string | boolean>) => void
}

export const POINTER_TRACK_DEFAULTS: Required<Pick<PointerTrackOptions, 'throttleRaf' | 'resetOnLeave'>>
export const MAGNETIC_DEFAULTS: Required<Pick<MagneticOptions, 'range' | 'strength' | 'maxOffset' | 'stiffness' | 'damping' | 'scaleOnActive'>>
export const SPRING_DEFAULTS: Required<Pick<SpringOptions, 'mass' | 'stiffness' | 'damping' | 'initialVelocity' | 'travelDistance'>>
export const POINTER_GLOW_DEFAULTS: Required<Pick<PointerGlowOptions, 'color' | 'radius' | 'intensity' | 'spread' | 'followSpeed' | 'blendMode'>>
export const SCAN_LIGHT_DEFAULTS: Required<Pick<ScanLightOptions, 'direction' | 'durationMs' | 'beamSize' | 'opacity' | 'insetPercent' | 'lineColor' | 'glowColor' | 'loop'>>
export const LASER_GLOW_DEFAULTS: Required<Pick<LaserGlowOptions, 'durationMs' | 'skewDeg' | 'bandWidthPercent' | 'highlightColor' | 'opacity'>>

export function prefersReducedMotion(): boolean
export function attachPointerTrack(element: HTMLElement | null, options?: PointerTrackOptions): CapabilityHandle
export function computeMagneticTarget(dx: number, dy: number, options?: MagneticOptions): { x: number; y: number }
export function stepMagneticSpring(
  state: { x: number; y: number; vx: number; vy: number },
  target: { x: number; y: number },
  options?: MagneticOptions,
): { x: number; y: number; vx: number; vy: number; settled: boolean }
export function attachMagnetic(element: HTMLElement | null, options?: MagneticOptions): CapabilityHandle
export function computeDampingRatio(options?: SpringOptions): number
export function stepHarmonicSpring(
  state: { position: number; velocity: number },
  target: number,
  dtSeconds: number,
  options?: SpringOptions,
): { position: number; velocity: number; settled: boolean }
export function attachSpring(element: HTMLElement | null, options?: SpringOptions): CapabilityHandle
export function attachPointerGlow(element: HTMLElement | null, options?: PointerGlowOptions): CapabilityHandle
export function applyScanLightConfig(element: HTMLElement | null, options?: ScanLightOptions): CapabilityHandle
export function applyLaserGlowConfig(element: HTMLElement | null, options?: LaserGlowOptions): CapabilityHandle
