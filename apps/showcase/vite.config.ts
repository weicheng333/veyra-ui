import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'
import { themeSectionPreload } from './build/theme-section-preload.mjs'

const launchEditor = process.env.LAUNCH_EDITOR ?? 'zed'
const pkg = (rel: string) => fileURLToPath(new URL(`../../packages/${rel}`, import.meta.url))

export default defineConfig({
  plugins: [vue(), VueDevTools({ launchEditor }), themeSectionPreload()],
  resolve: {
    alias: [
      { find: '@veyra-ui/core/vue', replacement: pkg('core/src/vue-wrap.mjs') },
      { find: '@veyra-ui/core/element-plus', replacement: pkg('core/src/element-plus.mjs') },
      { find: '@veyra-ui/core/taxonomy', replacement: pkg('core/taxonomy/ui-theme-taxonomy.json') },
      { find: /^@veyra-ui\/theme-flat-glass$/, replacement: pkg('theme-flat-glass/src/index.ts') },
      { find: /^@veyra-ui\/theme-flat-glass\/button$/, replacement: pkg('theme-flat-glass/src/button.ts') },
      { find: /^@veyra-ui\/theme-flat-glass\/switch$/, replacement: pkg('theme-flat-glass/src/switch.ts') },
      { find: /^@veyra-ui\/theme-flat-glass\/tooltip$/, replacement: pkg('theme-flat-glass/src/tooltip.ts') },
      { find: /^@veyra-ui\/theme-flat-glass\/icon$/, replacement: pkg('theme-flat-glass/src/icon.ts') },
      { find: /^@veyra-ui\/theme-flat-glass\/input$/, replacement: pkg('theme-flat-glass/src/input.ts') },
      { find: /^@veyra-ui\/theme-flat-glass\/catalog-filter$/, replacement: pkg('theme-flat-glass/src/catalog-filter.ts') },
      { find: /^@veyra-ui\/theme-flat-glass\/directives$/, replacement: pkg('theme-flat-glass/src/directives.ts') },
      { find: '@veyra-ui/theme-flat-glass/capabilities/css', replacement: pkg('theme-flat-glass/dist/capabilities.css') },
      { find: '@veyra-ui/theme-flat-glass/capabilities/manifest', replacement: pkg('theme-flat-glass/dist/capabilities-manifest.json') },
      { find: '@veyra-ui/theme-flat-glass/capabilities', replacement: pkg('theme-flat-glass/dist/capabilities.mjs') },
      { find: '@veyra-ui/theme-flat-glass/manifest', replacement: pkg('theme-flat-glass/theme-manifest.json') },
      { find: '@veyra-ui/theme-flat-glass/tokens', replacement: pkg('theme-flat-glass/tokens/theme.tokens.json') },
      { find: '@veyra-ui/theme-flat-glass/coverage', replacement: pkg('theme-flat-glass/components/coverage.json') },
      { find: /^@veyra-ui\/theme-soft-relief$/, replacement: pkg('theme-soft-relief/src/index.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/form-controls$/, replacement: pkg('theme-soft-relief/src/form-controls.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/collapse-transition$/, replacement: pkg('theme-soft-relief/src/collapse-transition.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/input$/, replacement: pkg('theme-soft-relief/src/input.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/button$/, replacement: pkg('theme-soft-relief/src/button.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/icon$/, replacement: pkg('theme-soft-relief/src/icon.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/nav-tabs$/, replacement: pkg('theme-soft-relief/src/nav-tabs.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/catalog-filter$/, replacement: pkg('theme-soft-relief/src/catalog-filter.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/drawer$/, replacement: pkg('theme-soft-relief/src/drawer.ts') },
      { find: /^@veyra-ui\/theme-soft-relief\/config-provider$/, replacement: pkg('theme-soft-relief/src/config-provider.ts') },
      { find: '@veyra-ui/theme-soft-relief/css', replacement: pkg('theme-soft-relief/css/index.css') },
      { find: '@veyra-ui/theme-soft-relief/components', replacement: pkg('theme-soft-relief/adapters/element-plus/index.css') },
      { find: '@veyra-ui/theme-soft-relief/engine', replacement: pkg('theme-soft-relief/src/lumen-engine.mjs') },
      { find: '@veyra-ui/theme-soft-relief/capabilities/css', replacement: pkg('theme-soft-relief/dist/capabilities.css') },
      { find: '@veyra-ui/theme-soft-relief/capabilities/manifest', replacement: pkg('theme-soft-relief/dist/capabilities-manifest.json') },
      { find: '@veyra-ui/theme-soft-relief/capabilities', replacement: pkg('theme-soft-relief/dist/capabilities.mjs') },
      { find: '@veyra-ui/theme-soft-relief/manifest', replacement: pkg('theme-soft-relief/theme-manifest.json') },
    ],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('.css') || id.includes('type=style')) return
          if (
            id.includes('/node_modules/vue/') ||
            id.includes('/node_modules/@vue/') ||
            id.includes('/node_modules/vue-router/') ||
            id.includes('/node_modules/vue-i18n/')
          ) {
            return 'vendor-vue'
          }
          if (id.includes('/@element-plus/icons-vue/')) {
            return 'vendor-ep-icons'
          }
          if (id.includes('/packages/effects/')) {
            if (
              id.endsWith('/lumen-rim.mjs') ||
              id.endsWith('/caret-glow.mjs') ||
              id.endsWith('/pointer-track.mjs')
            ) {
              return 'veyra-effects-base'
            }
            if (
              id.endsWith('/scan-light.mjs') ||
              id.endsWith('/magnetic.mjs') ||
              id.endsWith('/pointer-glow.mjs') ||
              id.endsWith('/goo-indicator.mjs')
            ) {
              return 'veyra-effects-surface'
            }
            if (
              id.endsWith('/border-beam.mjs') ||
              id.endsWith('/laser-glow.mjs') ||
              id.endsWith('/press-ripple.mjs') ||
              id.endsWith('/particle-field.mjs')
            ) {
              return 'veyra-effects-extras'
            }
          }
        },
      },
    },
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
})
