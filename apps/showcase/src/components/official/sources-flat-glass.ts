export const sourceLoaders = import.meta.glob('./generated/flat-glass/**/*.vue', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>
