import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [vue(), VueDevTools({ launchEditor: 'zed' })],
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
})
