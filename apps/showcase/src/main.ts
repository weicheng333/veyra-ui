import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import '@ui-design-system/theme-flat-smoked-glass/css'
import '@ui-design-system/theme-flat-smoked-glass/element-plus'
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