import { createRouter, createWebHistory } from 'vue-router'
import type { Component } from 'vue'

// Only public shell routes download the shell. Start it alongside the matched view.
function withSiteShell(load: () => Promise<{ default: Component }>) {
  return async () => {
    const [view] = await Promise.all([load(), import('../components/SiteShell.vue')])
    return view.default
  }
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/LandingPage.vue'),
      meta: { layout: 'landing' },
    },
    {
      path: '/themes',
      name: 'themes',
      component: withSiteShell(() => import('../views/ThemeCatalog.vue')),
    },
    { path: '/themes/flat-glass', redirect: to => ({ name: 'theme-components', query: to.query, hash: to.hash }) },
    {
      path: '/themes/flat-glass/components',
      name: 'theme-components',
      component: () => import('../views/ThemeComponents.vue'),
      meta: { layout: 'landing' },
    },
    {
      path: '/themes/flat-glass/templates/admin-console',
      name: 'flat-glass-admin-template',
      component: () => import('../views/ThemeAdminTemplateView.vue'),
      meta: { layout: 'landing' },
    },
    { path: '/themes/soft-relief', redirect: to => ({ name: 'soft-relief-components', query: to.query, hash: to.hash }) },
    {
      path: '/themes/soft-relief/components',
      name: 'soft-relief-components',
      component: () => import('../views/SoftReliefKit.vue'),
      meta: { layout: 'landing' },
    },
    {
      path: '/themes/soft-relief/templates/ai-portal',
      name: 'soft-relief-portal-template',
      component: () => import('../views/ThemeSoftReliefPortalView.vue'),
      meta: { layout: 'landing' },
    },
    // Backward-compatible redirects from previous Margin URLs
    { path: '/themes/margin', redirect: to => ({ name: 'soft-relief-components', query: to.query, hash: to.hash }) },
    { path: '/themes/margin/components', redirect: to => ({ name: 'soft-relief-components', query: to.query, hash: to.hash }) },
    { path: '/themes/margin/templates/ai-portal', redirect: () => ({ name: 'soft-relief-portal-template' }) },
    {
      path: '/interaction-motion',
      name: 'interaction-motion',
      component: withSiteShell(() => import('../views/SharedInteractionMotionView.vue')),
    },
    {
      path: '/capabilities',
      redirect: to => ({ name: 'interaction-motion', query: to.query }),
    },
    {
      path: '/guides/integration',
      name: 'integration',
      component: withSiteShell(() => import('../views/IntegrationGuide.vue')),
    },
    { path: '/guides/platforms', redirect: '/guides/integration' },
    { path: '/guides/component-adapters', redirect: '/guides/integration' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  async scrollBehavior(to) {
    let legacy: string | undefined
    if (to.name === 'theme-components' && to.hash) {
      const { default: showcaseCatalog } = await import('../data/flatGlassShowcase.json')
      legacy = showcaseCatalog.find(entry => to.hash === '#component-' + entry.id)?.foundation
    }
    if ((to.name === 'theme-components' || to.name === 'soft-relief-components') && to.hash) {
      const section = document.getElementById(legacy ? 'foundation-' + legacy : to.hash.slice(1))
      if (section) return { el: section, top: Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0 }
    }
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})
