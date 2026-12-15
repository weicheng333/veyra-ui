import type { Component } from 'vue'
import type {
  ThemeComponentEnhancerConfig,
  ThemeComponentEnhancerContext,
  ThemeComponentEnhancerLifecycle,
} from './vue-wrap.mjs'

export type MotionEffectId =
  | 'auto'
  | 'none'
  | 'lumen-rim'
  | 'caret-glow'
  | 'border-beam'
  | 'scan-light'
  | 'laser-glow'
  | 'pointer-glow'
  | 'press-ripple'
  | 'magnetic'

export type ButtonMotionEffect =
  | 'auto'
  | 'none'
  | 'lumen-rim'
  | 'border-beam'
  | 'scan-light'
  | 'laser-glow'
  | 'pointer-glow'
  | 'press-ripple'
  | 'magnetic'

export type CardMotionEffect =
  | 'auto'
  | 'none'
  | 'lumen-rim'
  | 'border-beam'
  | 'scan-light'
  | 'laser-glow'
  | 'pointer-glow'

export type InputMotionEffect =
  | 'auto'
  | 'none'
  | 'caret-glow'
  | 'lumen-rim'
  | 'border-beam'
  | 'laser-glow'
  | 'pointer-glow'

export type TagMotionEffect =
  | 'auto'
  | 'none'
  | 'lumen-rim'
  | 'border-beam'
  | 'scan-light'
  | 'laser-glow'

export type CheckTagMotionEffect =
  | 'auto'
  | 'none'
  | 'lumen-rim'
  | 'border-beam'
  | 'laser-glow'

export type AlertMotionEffect =
  | 'auto'
  | 'none'
  | 'lumen-rim'
  | 'border-beam'
  | 'scan-light'
  | 'laser-glow'
  | 'pointer-glow'

export type SegmentedMotionEffect = 'auto' | 'none'

export interface ComponentMotionEffectMap {
  VButton: ButtonMotionEffect
  VCard: CardMotionEffect
  VInput: InputMotionEffect
  VTag: TagMotionEffect
  VCheckTag: CheckTagMotionEffect
  VAlert: AlertMotionEffect
  VSegmented: SegmentedMotionEffect
}

export type MotionComponentKey = keyof ComponentMotionEffectMap

export type WithMotionEffect<T extends Component, K extends MotionComponentKey> = T & {
  new (): {
    $props: {
      /**
       * Selects the interactive motion/lighting effect attached to this component.
       * `'auto'` uses the active theme signature; `'none'` disables overlays cleanly.
       */
      motionEffect?: ComponentMotionEffectMap[K]
    }
  }
}

export interface MotionEffectMeta {
  readonly id: MotionEffectId
  readonly label: { readonly zh: string; readonly en: string }
  readonly description: { readonly zh: string; readonly en: string }
}

export interface ComponentMotionSpec {
  readonly catalogEntryId: string
  readonly effects: readonly string[]
  readonly defaultByTheme: Readonly<Record<string, string>>
}

export declare const MOTION_EFFECT_CATALOG: Readonly<Record<MotionEffectId, MotionEffectMeta>>
export declare const COMPONENT_MOTION_MATRIX: Readonly<Record<MotionComponentKey, ComponentMotionSpec>>
export declare const MOTION_EFFECT_PROP_DEF: { type: StringConstructor; default: 'auto' }

export declare function getComponentMotionSpec(publicName: string): ComponentMotionSpec | null
export declare function normalizeMotionEffectInput(value: unknown): string
export declare function resolveComponentMotionEffect(publicName: string, requested: unknown, themeId: string): string

export type MotionAttachFn = (
  target: HTMLElement,
  host: HTMLElement,
  ctx: ThemeComponentEnhancerContext,
) => void | (() => void) | (ThemeComponentEnhancerLifecycle & { updateConfig?: (next: Record<string, unknown>) => void })

export interface ComponentMotionEnhancerOptions {
  themeId: string
  componentName: MotionComponentKey
  extraProps?: Record<string, unknown>
  syncHandlers?: Record<string, MotionAttachFn>
  asyncLoaders?: Record<string, () => Promise<MotionAttachFn>>
  resolveTarget?: (el: HTMLElement, ctx: ThemeComponentEnhancerContext, effectId: string) => HTMLElement | null
  isInactive?: (el: HTMLElement, ctx: ThemeComponentEnhancerContext, effectId: string) => boolean
  observeAttributes?: string[]
  observeTheme?: (
    host: HTMLElement,
    target: HTMLElement,
    effectId: string,
    handle: unknown,
  ) => void | (() => void)
  onEffectChange?: (
    host: HTMLElement,
    target: HTMLElement | null,
    effectId: string,
    ctx: ThemeComponentEnhancerContext,
  ) => void
}

export declare function createComponentMotionEnhancer(
  options: ComponentMotionEnhancerOptions,
): ThemeComponentEnhancerConfig
