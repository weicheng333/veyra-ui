<template>
  <div class="site-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/" :title="t('shell.backToSite')">
        <span class="brand-mark"><span></span><span></span><span></span></span>
        <span class="brand-copy"><strong>VEYRA</strong><small>{{ t('brand.subtitle') }}</small></span>
      </RouterLink>
      <nav class="topnav" ref="navEl">
        <GooIndicator :left="indicator.left" :width="indicator.width" :height="32" :switching="switching" />
        <RouterLink to="/explore" class="topnav-overview" :class="{ active: route.path === '/explore' }" :aria-current="route.path === '/explore' ? 'page' : undefined">{{ t('nav.overview') }}</RouterLink>
        <RouterLink to="/themes" class="topnav-themes" :class="{ active: route.path === '/themes' || route.path.startsWith('/themes/') }" :aria-current="route.path === '/themes' || route.path.startsWith('/themes/') ? 'page' : undefined">{{ t('nav.themes') }}</RouterLink>
        <RouterLink to="/interaction-motion" class="topnav-motion" :class="{ active: route.path === '/interaction-motion' }" :aria-current="route.path === '/interaction-motion' ? 'page' : undefined">{{ t('nav.interactionMotion') }}</RouterLink>
        <RouterLink to="/guides/platforms" class="topnav-platforms" :class="{ active: route.path.startsWith('/guides/platforms') }" :aria-current="route.path.startsWith('/guides/platforms') ? 'page' : undefined">{{ t('nav.platforms') }}</RouterLink>
        <RouterLink to="/guides/component-adapters" class="topnav-adapters" :class="{ active: route.path.startsWith('/guides/component-adapters') }" :aria-current="route.path.startsWith('/guides/component-adapters') ? 'page' : undefined">{{ t('nav.adapters') }}</RouterLink>
        <RouterLink v-if="!isProd" to="/architecture" class="topnav-architecture" :class="{ active: route.path === '/architecture' }" :aria-current="route.path === '/architecture' ? 'page' : undefined">{{ t('nav.architecture') }}</RouterLink>
        <RouterLink v-if="!isProd" to="/roadmap" class="topnav-roadmap" :class="{ active: route.path === '/roadmap' }" :aria-current="route.path === '/roadmap' ? 'page' : undefined">{{ t('nav.roadmap') }}</RouterLink>
      </nav>
      <div class="topbar-meta">
        <div class="lang-switch" role="group" :aria-label="t('lang.label')">
          <button
            v-for="loc in SUPPORTED_LOCALES"
            :key="loc"
            type="button"
            :class="{ active: locale === loc }"
            :aria-pressed="locale === loc"
            @click="changeLocale(loc)"
          >{{ shortLabel(loc) }}</button>
        </div>
        <span class="live-dot"></span><span>{{ t('topbar.foundation') }}</span>
      </div>
    </header>

    <div class="layout">
      <main id="main-content" class="main-content" tabindex="-1">
        <RouterView />
        <footer class="site-footer"><span>{{ t('footer.left') }}</span><span>{{ t('footer.right') }}</span></footer>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'
import GooIndicator from './GooIndicator.vue'
import { SUPPORTED_LOCALES, setLocale, type SupportedLocale } from '../i18n'

const route = useRoute()
const { t, locale } = useI18n()

const isProd = import.meta.env.PROD

const navEl = ref<HTMLElement | null>(null)
const indicator = ref({ left: 0, width: 0 })
const switching = ref(false)
// Keep in sync with the `.topnav` horizontal padding in styles/main.css: it
// reserves this much room on the first/last tab so the pill is never clipped.
const INDICATOR_PAD_X = 14
let switchTimer: number | undefined

function measureActive(): void {
  const nav = navEl.value
  if (!nav) {
    indicator.value = { left: 0, width: 0 }
    return
  }
  const active = nav.querySelector<HTMLElement>('a.active')
  if (!active) {
    indicator.value = { left: 0, width: 0 }
    return
  }
  // Use float geometry relative to the nav border box instead of the integer
  // `offsetLeft`/`clientWidth` pair, which used to leave a ~0.4px error and
  // could round a side down to zero.
  const navBox = nav.getBoundingClientRect()
  const activeBox = active.getBoundingClientRect()
  if (nav.scrollWidth > nav.clientWidth && getComputedStyle(nav).overflowX === 'auto') {
    if (activeBox.left < navBox.left) nav.scrollLeft += activeBox.left - navBox.left
    else if (activeBox.right > navBox.right) nav.scrollLeft += activeBox.right - navBox.right
  }
  if (activeBox.width === 0) {
    indicator.value = { left: 0, width: 0 }
    return
  }
  const activeLeft = activeBox.left - navBox.left
  const activeRight = activeBox.right - navBox.left
  // Keep the clamp: the pill may grow into the reserved nav padding but must
  // never leave the nav's box (it is clipped by the goo frame anyway).
  const left = Math.max(0, activeLeft - INDICATOR_PAD_X)
  const right = Math.min(navBox.width, activeRight + INDICATOR_PAD_X)
  indicator.value = {
    left,
    width: Math.max(0, right - left),
  }
}

function triggerSwitch(): void {
  switching.value = true
  if (switchTimer !== undefined) window.clearTimeout(switchTimer)
  switchTimer = window.setTimeout(() => {
    switching.value = false
  }, 900)
}

function onNavChange(): void {
  nextTick(() => {
    measureActive()
    triggerSwitch()
  })
}

let routeWatchInitialized = false

function onRouteChange(_to: string, from: string): void {
  nextTick(() => {
    measureActive()
    if (!routeWatchInitialized) {
      routeWatchInitialized = true
      // Skip the initial router resolution (START_LOCATION "/" -> current route).
      // A first change from an internal route is a real user navigation and should animate.
      if (from === '/') return
    }
    triggerSwitch()
  })
}

function shortLabel(loc: SupportedLocale): string {
  return loc === 'zh-CN' ? '中' : 'EN'
}

function changeLocale(loc: SupportedLocale): void {
  setLocale(loc)
}

onMounted(() => {
  nextTick(measureActive)
  window.addEventListener('resize', measureActive)
  // Fonts change nav label widths after the first paint; re-measure once ready.
  document.fonts?.ready.then(() => nextTick(measureActive)).catch(() => undefined)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measureActive)
  if (switchTimer !== undefined) window.clearTimeout(switchTimer)
})

watch(() => route.path, onRouteChange)
watch(() => locale.value, onNavChange)
</script>
