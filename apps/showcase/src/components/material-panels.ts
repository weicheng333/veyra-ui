export const materialPanels = ['spec', 'api', 'adapter', 'code'] as const
export type MaterialPanel = typeof materialPanels[number]
