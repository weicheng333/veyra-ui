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

export type TelemetryCallback = (data: Record<string, number | string | boolean>) => void

export interface BaseCapabilityOptions {
  forceReducedMotion?: boolean
  disabled?: boolean
  onTelemetry?: TelemetryCallback
}

export interface PointerTrackOptions extends BaseCapabilityOptions {
  throttleRaf?: boolean
  resetOnLeave?: boolean
  onMove?: (state: PointerTrackState) => void
  onLeave?: (state: PointerTrackState) => void
}

export interface EdgeSnapDragOptions extends BaseCapabilityOptions {
  axis?: 'both' | 'x' | 'y' | string
  snapThreshold?: number
  edgePadding?: number
  returnDurationMs?: number
  easing?: string
}

export interface DragSortOptions extends BaseCapabilityOptions {
  durationMs?: number
  easing?: string
  ghostOpacity?: number
  elevationScale?: number
}

export interface StaggerMotionOptions extends BaseCapabilityOptions {
  effect?: 'translate-y' | 'scale' | 'rotate' | 'fade' | string
  distance?: number
  durationMs?: number
  staggerMs?: number
  easing?: string
}

export interface PressRippleOptions extends BaseCapabilityOptions {
  color?: string
  opacity?: number
  durationMs?: number
  pressScale?: number
  reboundScale?: number
  easing?: string
}

export interface GooIndicatorOptions extends BaseCapabilityOptions {
  activeSelector?: string
  surfaceClass?: string
  borderColor?: string
  color?: string
  gooBlur?: number
  stretch?: number
  squash?: number
  speed?: number
  glide?: number
  draggable?: boolean
  itemSelector?: string
  onSelect?: (item: HTMLElement) => void
  height?: number
  padX?: number
  leadMs?: number
  tailMs?: number
  holdMs?: number
  easing?: string
}

export interface GooIndicatorHandle extends CapabilityHandle {
  setGeometry(geometry: { left: number; width: number }, options?: { immediate?: boolean; fromDrag?: boolean }): void
  setSwitching(on: boolean): void
  trigger(): void
}

export interface MagneticOptions extends BaseCapabilityOptions {
  range?: number
  strength?: number
  maxOffset?: number
  stiffness?: number
  damping?: number
  scaleOnActive?: number
}

export interface SpringOptions extends BaseCapabilityOptions {
  mass?: number
  stiffness?: number
  damping?: number
  initialVelocity?: number
  travelDistance?: number
}

export interface FlipTransitionOptions extends BaseCapabilityOptions {
  durationMs?: number
  staggerMs?: number
  easing?: string
  scaleTransform?: boolean
}

export interface ScrollRevealOptions extends BaseCapabilityOptions {
  parallaxDepth?: number
  distance?: number
  revealThreshold?: number
  smoothing?: number
}

export interface TextScrambleOptions extends BaseCapabilityOptions {
  mode?: 'scramble' | 'typewriter' | 'numeric-roll' | string
  durationMs?: number
  speedMs?: number
  charset?: 'alphanumeric' | 'symbols' | 'hex' | string
  loop?: boolean
}

export interface PointerGlowOptions extends BaseCapabilityOptions {
  color?: string
  radius?: number
  intensity?: number
  spread?: number
  followSpeed?: number
  blendMode?: string
}

export interface CaretGlowOptions extends BaseCapabilityOptions {
  input?: HTMLInputElement | null
  glowColor?: string
  coreColor?: string
  themeProgress?: number
  intensity?: number
  wash?: number
  scale?: number
}

export interface LumenRimOptions extends BaseCapabilityOptions {
  /** Optional unclipped render host; pointer tracking still belongs to the element. */
  canvasHost?: HTMLElement
  canvasViewport?: HTMLElement
  coreColor?: string
  themeProgress?: number
  initialFocus?: boolean
  onIdle?: () => void
  glowColor?: string
  intensity?: number
  span?: number
  haloScale?: number
  wash?: number
  restGlow?: number
  returnToRest?: boolean
  stiffness?: number
  damping?: number
  clickFlash?: boolean
  trackContainer?: HTMLElement
  initialPoint?: { clientX: number; clientY: number }
}

export interface BorderBeamOptions extends BaseCapabilityOptions {
  color?: string
  secondaryColor?: string
  durationMs?: number
  beamLength?: number
  borderWidth?: number
  glowSpread?: number
  opacity?: number
  direction?: 'cw' | 'ccw' | string
  paused?: boolean
}

export interface ScanLightOptions extends BaseCapabilityOptions {
  direction?: 'vertical' | 'horizontal' | string
  durationMs?: number
  beamSize?: number
  opacity?: number
  insetPercent?: number
  lineColor?: string
  glowColor?: string
  loop?: boolean
}

export interface LaserGlowOptions extends BaseCapabilityOptions {
  durationMs?: number
  skewDeg?: number
  bandWidthPercent?: number
  highlightColor?: string
  opacity?: number
}

export interface LiquidRefractionOptions extends BaseCapabilityOptions {
  refractionStrength?: number
  frequency?: number
  speed?: number
  followSpeed?: number
  causticOpacity?: number
}

export interface ParticleBurstOptions extends BaseCapabilityOptions {
  mode?: 'burst' | 'trail' | 'attract' | string
  count?: number
  size?: number
  color?: string
  speed?: number
  lifetimeMs?: number
  gravity?: number
}

export interface Tilt3DOptions extends BaseCapabilityOptions {
  perspective?: number
  maxTilt?: number
  scale?: number
  followSpeed?: number
  glareOpacity?: number
  depthOffset?: number
}

export interface MarqueeOptions extends BaseCapabilityOptions {
  durationSec?: number
  direction?: 'left' | 'right' | string
  gap?: number
  pauseOnHover?: boolean
  edgeFadePercent?: number
}

export interface ShelfScrollOptions extends BaseCapabilityOptions {
  stepRatio?: number
  snapAlign?: 'start' | 'center' | 'end' | string
  gap?: number
  wheelHorizontal?: boolean
}

export const POINTER_TRACK_DEFAULTS: Record<string, unknown>
export const EDGE_SNAP_DRAG_DEFAULTS: Record<string, unknown>
export const DRAG_SORT_DEFAULTS: Record<string, unknown>
export const STAGGER_MOTION_DEFAULTS: Record<string, unknown>
export const PRESS_RIPPLE_DEFAULTS: Record<string, unknown>
export const MAGNETIC_DEFAULTS: Record<string, unknown>
export const SPRING_DEFAULTS: Record<string, unknown>
export const FLIP_TRANSITION_DEFAULTS: Record<string, unknown>
export const SCROLL_REVEAL_DEFAULTS: Record<string, unknown>
export const TEXT_SCRAMBLE_DEFAULTS: Record<string, unknown>
export const POINTER_GLOW_DEFAULTS: Record<string, unknown>
export const LUMEN_RIM_DEFAULTS: Record<string, unknown>
export const CARET_GLOW_DEFAULTS: Record<string, unknown>
export const BORDER_BEAM_DEFAULTS: Record<string, unknown>
export const SCAN_LIGHT_DEFAULTS: Record<string, unknown>
export const LASER_GLOW_DEFAULTS: Record<string, unknown>
export const LIQUID_REFRACTION_DEFAULTS: Record<string, unknown>
export const PARTICLE_BURST_DEFAULTS: Record<string, unknown>
export const TILT_3D_DEFAULTS: Record<string, unknown>
export const GOO_INDICATOR_DEFAULTS: Record<string, unknown>
export const MARQUEE_DEFAULTS: Record<string, unknown>
export const SHELF_SCROLL_DEFAULTS: Record<string, unknown>

export function prefersReducedMotion(): boolean
export function attachPointerTrack(element: HTMLElement | null, options?: PointerTrackOptions): CapabilityHandle
export function attachEdgeSnapDrag(element: HTMLElement | null, options?: EdgeSnapDragOptions): CapabilityHandle
export function attachDragSort(element: HTMLElement | null, options?: DragSortOptions): CapabilityHandle
export function attachStaggerMotion(element: HTMLElement | null, options?: StaggerMotionOptions): CapabilityHandle
export function attachPressRipple(element: HTMLElement | null, options?: PressRippleOptions): CapabilityHandle
export function mountGooIndicator(root: HTMLElement | null, options?: GooIndicatorOptions): GooIndicatorHandle
export function attachGooIndicator(container: HTMLElement | null, options?: GooIndicatorOptions): CapabilityHandle & { update(): void; trigger(): void }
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
export function attachFlipTransition(element: HTMLElement | null, options?: FlipTransitionOptions): CapabilityHandle
export function attachScrollReveal(element: HTMLElement | null, options?: ScrollRevealOptions): CapabilityHandle
export function attachTextScramble(element: HTMLElement | null, options?: TextScrambleOptions): CapabilityHandle
export function attachPointerGlow(element: HTMLElement | null, options?: PointerGlowOptions): CapabilityHandle
export function createRoundedPerimeter(x: number, y: number, w: number, h: number, r: number): (u: number) => [number, number]
export function attachLumenRim(element: HTMLElement | null, options?: LumenRimOptions): CapabilityHandle
export function attachCaretGlow(element: HTMLElement | null, options?: CaretGlowOptions): CapabilityHandle
export function applyBorderBeamConfig(element: HTMLElement | null, options?: BorderBeamOptions): CapabilityHandle
export function applyScanLightConfig(element: HTMLElement | null, options?: ScanLightOptions): CapabilityHandle
export function applyLaserGlowConfig(element: HTMLElement | null, options?: LaserGlowOptions): CapabilityHandle
export function attachLiquidRefraction(element: HTMLElement | null, options?: LiquidRefractionOptions): CapabilityHandle
export function attachParticleBurst(element: HTMLElement | null, options?: ParticleBurstOptions): CapabilityHandle
export function attachTilt3D(element: HTMLElement | null, options?: Tilt3DOptions): CapabilityHandle
export function attachMarquee(element: HTMLElement | null, options?: MarqueeOptions): CapabilityHandle
export function attachShelfScroll(element: HTMLElement | null, options?: ShelfScrollOptions): CapabilityHandle & { step?: (dir?: number) => void }

export { attachParticleField, type ParticleFieldOptions, type ParticleFieldHandle } from './particle-field.mjs'
