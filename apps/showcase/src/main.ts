import { createApp } from 'vue'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/dm-mono/latin-400.css'
import '@fontsource/dm-mono/latin-500.css'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'
// Palette stylesheets must come after the theme CSS so their --fg-* overrides win.
import '@veyra-ui/theme-flat-glass/css/palettes/rose.css'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
// Arco Design Vue adapter + gallery scaffolding. Arco itself is NOT installed:
// the gallery previews reproduce its DOM shape and are painted by this adapter.
import '@veyra-ui/theme-flat-glass/arco-design'
import './styles/arco-preview.css'
import './styles/main.css'
import './styles/landing.css'
import './styles/overview.css'
import App from './App.vue'
import { router } from './router'
import { i18n } from './i18n'

document.documentElement.classList.add('dark')

const app = createApp(App)
app.use(router)
app.use(i18n)
app.use(ElementPlus)
app.mount('#app')