import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../views/LandingPage.vue'
import LibraryOverview from '../views/LibraryOverview.vue'
import ThemeCatalog from '../views/ThemeCatalog.vue'
import ThemeDetail from '../views/ThemeDetail.vue'
import ThemeComponents from '../views/ThemeComponents.vue'
import PlatformGuide from '../views/PlatformGuide.vue'
import AdapterGuide from '../views/AdapterGuide.vue'
import RoadmapView from '../views/RoadmapView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: LandingPage, meta: { layout: 'landing' } },
    { path: '/explore', name: 'overview', component: LibraryOverview },
    { path: '/themes', name: 'themes', component: ThemeCatalog },
    { path: '/themes/flat-smoked-glass-v5', name: 'theme-detail', component: ThemeDetail },
    { path: '/themes/flat-smoked-glass-v5/components', name: 'theme-components', component: ThemeComponents },
    { path: '/guides/platforms', name: 'platforms', component: PlatformGuide },
    { path: '/guides/component-adapters', name: 'adapters', component: AdapterGuide },
    {
      path: '/roadmap',
      name: 'roadmap',
      component: RoadmapView,
      beforeEnter: (_to, _from, next) => {
        if (import.meta.env.PROD) next('/')
        else next()
      },
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to) {
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    // Every page change starts at the very top; no smooth scroll from the previous page bottom.
    return { top: 0 }
  },
})
