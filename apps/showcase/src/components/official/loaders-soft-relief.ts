import type { Component } from 'vue'

export const loaders = import.meta.glob('./generated/soft-relief/**/*.vue', {
  import: 'default',
}) as Record<string, () => Promise<Component>>
