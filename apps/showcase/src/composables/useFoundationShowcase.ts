import { inject, type InjectionKey, type Ref } from 'vue'

export interface FoundationShowcase {
  copy: (zh: string, en: string) => string
  values: Readonly<Ref<Record<string, string>>>
}

export const foundationShowcaseKey: InjectionKey<FoundationShowcase> = Symbol('foundation-showcase')

export function useFoundationShowcase() {
  return inject(foundationShowcaseKey)!
}
