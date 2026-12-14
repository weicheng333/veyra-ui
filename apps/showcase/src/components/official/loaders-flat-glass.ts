import type { Component } from 'vue'

export const loaders = import.meta.glob('./generated/flat-glass/**/*.vue', {
  import: 'default',
}) as Record<string, () => Promise<Component>>
