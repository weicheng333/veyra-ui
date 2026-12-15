import type { App, Component, Directive } from 'vue'

export interface ThemeComponentEnhancerContext {
  name: string
  props: Record<string, unknown>
  attrs: Record<string, unknown>
}

export interface ThemeComponentEnhancerLifecycle {
  update?: (context: ThemeComponentEnhancerContext) => void
  unmount: () => void
}

export type ThemeComponentEnhancer = (
  el: HTMLElement,
  context: ThemeComponentEnhancerContext,
) => void | (() => void) | ThemeComponentEnhancerLifecycle

export interface ThemeComponentEnhancerConfig {
  props?: Record<string, unknown>
  mount: ThemeComponentEnhancer
}

export type ThemeComponentEnhancerOption = ThemeComponentEnhancer | ThemeComponentEnhancerConfig

export declare function themeComponent<T extends Component>(
  definition: T,
  publicName: string,
  enhancer?: ThemeComponentEnhancerOption,
): T

export declare function createThemePlugin(
  components: Record<string, Component>,
  directives?: Record<string, Directive>,
): { install(app: App): void }

export interface NavTabItem {
  readonly id: string
  readonly label: string
  readonly href: string
}
export function createNavTabs(theme: string): import('vue').DefineComponent<{
  items: readonly NavTabItem[]
  activeId?: string
  label?: string
  /** RouterLink-compatible component: receives `to` and renders a link. */
  linkComponent?: Component
}>

export interface CatalogFilterItem {
  readonly id: string
  readonly label: string
  readonly count?: number
  readonly disabled?: boolean
}

export interface CatalogFilterGroup {
  readonly id: string
  readonly label: string
  readonly items: readonly CatalogFilterItem[]
}

export interface CatalogFilterDependencies {
  Collapse: Component
  CollapseItem: Component
  Icon: Component
  ChevronIcon: Component
}

export function createCatalogFilter(
  theme: string,
  components: CatalogFilterDependencies,
): import('vue').DefineComponent<
  {
    mode?: 'flat' | 'accordion'
    modelValue?: string
    items?: readonly CatalogFilterItem[]
    groups?: readonly CatalogFilterGroup[]
    title?: string
    ariaLabel?: string
    emptyLabel?: string
    accordion?: boolean
    searching?: boolean
    itemDataAttr?: string
  },
  Record<string, never>,
  unknown,
  Record<string, never>,
  Record<string, never>,
  import('vue').ComponentOptionsMixin,
  import('vue').ComponentOptionsMixin,
  {
    'update:modelValue': (id: string) => boolean
    select: (id: string) => boolean
  }
>

export type {
  AlertMotionEffect,
  ButtonMotionEffect,
  CardMotionEffect,
  CheckTagMotionEffect,
  ComponentMotionEffectMap,
  ComponentMotionEnhancerOptions,
  ComponentMotionSpec,
  InputMotionEffect,
  MotionAttachFn,
  MotionComponentKey,
  MotionEffectId,
  MotionEffectMeta,
  SegmentedMotionEffect,
  TagMotionEffect,
  WithMotionEffect,
} from './motion-effects.mjs'
export {
  COMPONENT_MOTION_MATRIX,
  MOTION_EFFECT_CATALOG,
  MOTION_EFFECT_PROP_DEF,
  createComponentMotionEnhancer,
  getComponentMotionSpec,
  normalizeMotionEffectInput,
  resolveComponentMotionEffect,
} from './motion-effects.mjs'
