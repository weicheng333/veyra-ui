import coverage from '../../../../packages/theme-flat-glass/components/coverage.json'
import theme from '../../../../packages/theme-flat-glass/tokens/theme.tokens.json'

type AppearanceId = keyof typeof theme.themeDesign.surfaceAppearances

interface AppearanceVariant {
  id: string
  scopes: string[]
  styleMaterials: string[]
  implementationStatus: string
  validationStatus: string
  previewClass?: string
  tokens?: string[]
}

interface AppearanceDecision {
  baseComponent: string
  classification: string
  defaultAppearance: string | null
  appearances: AppearanceVariant[]
  unsupportedAppearances: Record<string, string[]>
  decisionReason: string[]
  native?: AppearanceDecision
}

const decisions: Record<string, AppearanceDecision> = coverage.appearanceCapabilities.components
export const componentAppearance = (id: string) => decisions[id]
export const appearanceLabel = (id: string) => theme.themeDesign.surfaceAppearances[id as AppearanceId] ?? id
