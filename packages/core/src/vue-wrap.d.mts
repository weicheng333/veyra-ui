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
