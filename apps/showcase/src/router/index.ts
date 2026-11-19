import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../views/LandingPage.vue'
import LibraryOverview from '../views/LibraryOverview.vue'
import ThemeCatalog from '../views/ThemeCatalog.vue'
import ThemeDetail from '../views/ThemeDetail.vue'
import ThemeComponents from '../views/ThemeComponents.vue'
import ThemeScenes from '../views/ThemeScenes.vue'
import ThemeMaterial from '../views/ThemeMaterial.vue'
import PlatformGuide from '../views/PlatformGuide.vue'
import AdapterGuide from '../views/AdapterGuide.vue'
import RoadmapView from '../views/RoadmapView.vue'
import ArchitectureView from '../views/ArchitectureView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: LandingPage, meta: { layout: 'landing' } },
    { path: '/explore', name: 'overview', component: LibraryOverview },
    { path: '/themes', name: 'themes', component: ThemeCatalog },
    { path: '/themes/flat-glass', name: 'theme-detail', component: ThemeDetail },
    { path: '/themes/flat-glass/components', name: 'theme-components', component: ThemeComponents },
    {
      path: '/themes/flat-glass/scenes',
      name: 'theme-scenes',
      component: ThemeScenes,
      // A scene is a full-page product surface: it owns the whole width.
      meta: { fullBleed: true },
    },
    {
      path: '/themes/flat-glass/material',
      name: 'theme-material',
      component: ThemeMaterial,
      // Dev-only documentation: production falls back to the theme detail.
      beforeEnter: (_to, _from, next) => {
        if (import.meta.env.PROD) next('/themes/flat-glass')
        else next()
      },
    },
    { path: '/guides/platforms', name: 'platforms', component: PlatformGuide },
    { path: '/guides/component-adapters', name: 'adapters', component: AdapterGuide },
    {
      path: '/architecture',
      name: 'architecture',
      component: ArchitectureView,
      // Dev-only: production falls back to the home page.
      beforeEnter: (_to, _from, next) => {
        if (import.meta.env.PROD) next('/')
        else next()
      },
    },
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
