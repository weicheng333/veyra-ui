import { inject, type InjectionKey, type Ref } from 'vue'

export type FoundationThemeId = 'flat-glass' | 'soft-relief'

export interface FoundationShowcase {
  copy: (zh: string, en: string) => string
  values: Readonly<Ref<Record<string, string>>>
  themeId: FoundationThemeId
}

export const foundationShowcaseKey: InjectionKey<FoundationShowcase> = Symbol('foundation-showcase')

export function useFoundationShowcase() {
  return inject(foundationShowcaseKey)!
}
