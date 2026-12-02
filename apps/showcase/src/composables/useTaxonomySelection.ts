import { inject, provide, type InjectionKey, type Ref, ref } from 'vue'

export interface TaxonomySelectionContext {
  selectedAnchorId: Ref<string>
  subcategory: Ref<string>
  selectAsset: (anchorId: string) => void
  clearSelection: () => void
}

export function usesTaxonomyWorkbench(section: string): boolean {
  return section === 'components' || section === 'materials' || section === 'foundations'
}

export const TAXONOMY_TOOLBAR_TARGET: InjectionKey<Ref<HTMLElement | null>> = Symbol('taxonomy-toolbar-target')

export const INLINE_COMPONENT_DETAILS: InjectionKey<Ref<boolean>> = Symbol('inline-component-details')

export const COMPONENT_INSPECTOR_TARGET: InjectionKey<Ref<HTMLElement | null>> = Symbol('component-inspector-target')

const TAXONOMY_SELECTION_KEY: InjectionKey<TaxonomySelectionContext> = Symbol('taxonomy-selection')

/**
 * Provides section-scoped item selection state so ThemeTaxonomySection renders
 * a Card Grid overview by default and switches into Detail View when an item is chosen.
 */
export function provideTaxonomySelection(context: TaxonomySelectionContext): void {
  provide(TAXONOMY_SELECTION_KEY, context)
}

/**
 * Injects the active theme section's selection controller, falling back to local
 * reactive state when rendered outside a kit view.
 */
export function useTaxonomySelection(): TaxonomySelectionContext {
  const existing = inject(TAXONOMY_SELECTION_KEY, null)
  if (existing) return existing

  const localId = ref('')
  return {
    selectedAnchorId: localId,
    subcategory: ref('all'),
    selectAsset: (anchorId: string) => {
      localId.value = anchorId
    },
    clearSelection: () => {
      localId.value = ''
    },
  }
}
