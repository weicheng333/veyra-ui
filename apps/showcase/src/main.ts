import { createApp } from 'vue'
import './styles/fonts.css'
import './styles/main.css'
import './styles/landing.css'
import App from './App.vue'
import { router } from './router'
import { i18n } from './i18n'

document.documentElement.classList.add('dark')

const app = createApp(App)
app.use(router)
app.use(i18n)
app.mount('#app')
