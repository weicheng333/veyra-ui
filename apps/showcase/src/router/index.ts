import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../views/LandingPage.vue'
import LibraryOverview from '../views/LibraryOverview.vue'
import ThemeCatalog from '../views/ThemeCatalog.vue'
import PlatformGuide from '../views/PlatformGuide.vue'
import AdapterGuide from '../views/AdapterGuide.vue'
import RoadmapView from '../views/RoadmapView.vue'
import ArchitectureView from '../views/ArchitectureView.vue'
import showcaseCatalog from '../data/flatGlassShowcase.json'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: LandingPage, meta: { layout: 'landing' } },
    { path: '/explore', name: 'overview', component: LibraryOverview },
    { path: '/themes', name: 'themes', component: ThemeCatalog },
    { path: '/themes/flat-glass', redirect: to => ({ name: 'theme-components', query: to.query, hash: to.hash }) },
    { path: '/themes/flat-glass/components', name: 'theme-components', component: () => import('../views/ThemeComponents.vue') },
    { path: '/themes/liquid-glass', redirect: to => ({ name: 'liquid-glass-components', query: to.query, hash: to.hash }) },
    { path: '/themes/liquid-glass/components', name: 'liquid-glass-components', component: () => import('../views/LiquidGlassKit.vue') },
    ...(import.meta.env.DEV ? [{
      path: '/themes/flat-glass/material',
      name: 'theme-material',
      component: () => import('../views/ThemeMaterial.vue'),
    }] : []),
    {
      path: '/interaction-motion',
      name: 'interaction-motion',
      component: () => import('../views/SharedInteractionMotionView.vue'),
    },
    {
      path: '/capabilities',
      redirect: to => ({ name: 'interaction-motion', query: to.query }),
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
    const legacy = to.name === 'theme-components'
      ? showcaseCatalog.find(entry => to.hash === '#component-' + entry.id)?.foundation
      : undefined
    if (to.name === 'theme-components' && to.hash) {
      const section = document.getElementById(legacy ? 'foundation-' + legacy : to.hash.slice(1))
      if (section) return { el: section, top: Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0 }
    }
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    // Every page change starts at the very top; no smooth scroll from the previous page bottom.
    return { top: 0 }
  },
})
