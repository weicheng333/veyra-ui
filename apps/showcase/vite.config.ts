import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'

// Vue DevTools "Open in editor" defaults to Zed. Override per shell with
// LAUNCH_EDITOR (e.g. LAUNCH_EDITOR=code pnpm dev for VS Code).
// Note: the Zed CLI still fails with "cannot start app bundle Zed 1.27.0"
// until the app bundle quarantine is cleared and LaunchServices is refreshed.
const launchEditor = process.env.LAUNCH_EDITOR ?? 'zed'

export default defineConfig({
  plugins: [vue(), VueDevTools({ launchEditor })],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
})
