export const sourceLoaders = import.meta.glob('./generated/soft-relief/**/*.vue', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>
