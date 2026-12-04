<template>
  <div ref="shellScope" class="mg-scope site-shell" :data-theme="siteThemeMode">
    <header class="site-header shell-header">
      <div class="shell-header-inner">
        <RouterLink class="shell-brand" to="/" :title="t('shell.backToSite')">
          <span class="shell-brand-mark" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="shell-brand-copy">
            <strong>VEYRA</strong>
            <small>{{ t('brand.subtitle') }}</small>
          </span>
        </RouterLink>

        <VNavTabs
          class="shell-nav"
          :label="locale === 'zh-CN' ? '主导航' : 'Primary navigation'"
          :items="navigation"
          :active-id="activeNavigation"
          :link-component="RouterLink"
        />

        <div class="nav-actions shell-actions">
          <button
            type="button"
            data-theme-toggle
            :aria-checked="siteThemeMode === 'dark'"
            :aria-label="locale === 'zh-CN' ? '切换官网浅色与深色模式' : 'Toggle site light and dark theme'"
            @click="toggleSiteTheme"
          />
          <div class="billing-toggle shell-lang-seg" role="group" :aria-label="t('lang.label')">
            <button
              v-for="loc in SUPPORTED_LOCALES"
              :key="loc"
              type="button"
              :class="{ active: locale === loc }"
              :aria-pressed="locale === loc"
              @click="changeLocale(loc)"
            >{{ shortLabel(loc) }}</button>
          </div>
        </div>
      </div>
    </header>

    <main id="main-content" class="shell-main" tabindex="-1">
      <VeyraConfigProvider>
        <RouterView />
      </VeyraConfigProvider>
      <footer class="site-footer shell-footer">
        <span>{{ t('footer.left') }}</span>
        <span>{{ t('footer.right') }}</span>
      </footer>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, setLocale, type SupportedLocale } from '../i18n'
import { useSiteTheme } from '../composables/useSiteTheme'
import VeyraConfigProvider from './VeyraConfigProvider.vue'
import { VNavTabs } from '@veyra-ui/theme-soft-relief/nav-tabs'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/nav-tabs.css'
import '@veyra-ui/effects/lumen-rim.css'
import { mountSoftReliefLumen } from '@veyra-ui/theme-soft-relief/engine'

const route = useRoute()
const { t, locale } = useI18n()
const { siteThemeMode, toggleSiteTheme } = useSiteTheme()
const navigation = computed(() => [
  { id: 'themes', href: '/themes', label: t('nav.themes') },
  { id: 'motion', href: '/interaction-motion', label: t('nav.interactionMotion') },
  { id: 'platforms', href: '/guides/integration', label: locale.value === 'zh-CN' ? '平台' : 'Platforms' },
])
const activeNavigation = computed(() => {
  const path = route.path
  if (path === '/themes' || path.startsWith('/themes/')) return 'themes'
  if (path === '/interaction-motion') return 'motion'
  if (path === '/guides' || path.startsWith('/guides/')) return 'platforms'
})
const shellScope = ref<HTMLElement | null>(null)
let shellLumen: ReturnType<typeof mountSoftReliefLumen> | null = null

function shortLabel(loc: SupportedLocale): string {
  return loc === 'zh-CN' ? '中' : 'EN'
}

function changeLocale(loc: SupportedLocale): void {
  setLocale(loc)
}

onMounted(() => {
  if (shellScope.value) {
    shellLumen = mountSoftReliefLumen(shellScope.value)
  }
})

watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    shellLumen?.refresh()
  },
)

onBeforeUnmount(() => {
  shellLumen?.destroy()
  shellLumen = null
})
</script>

<style scoped>
.site-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  --shell-topbar-h: 72px;
}

.shell-header {
  position: sticky;
  top: 0;
  z-index: 50;
  padding: 0 40px;
}

.shell-header-inner {
  max-width: 1440px;
  margin: 0 auto;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.shell-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
}

.shell-brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: var(--lk-raised);
  box-shadow:
    inset 0 1.5px 0 rgb(255 255 255 / calc(0.2 * var(--q) + 0.95 * var(--p))),
    0 4px 12px rgb(0 0 0 / calc(0.4 * var(--q) + 0.14 * var(--p)));
}

.shell-brand-mark span {
  display: block;
  width: 3px;
  border-radius: 4px;
  background: var(--lk-glow);
  transform: skewX(-16deg);
}
.shell-brand-mark span:nth-child(1) { height: 10px; opacity: 0.6; }
.shell-brand-mark span:nth-child(2) { height: 17px; }
.shell-brand-mark span:nth-child(3) { height: 13px; opacity: 0.8; }

.shell-brand-copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.shell-brand-copy strong {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--fg);
}

.shell-brand-copy small {
  font-size: 12px;
  color: var(--muted);
}

.shell-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
}

.shell-lang-seg {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px !important;
  border-radius: 13px !important;
}

.shell-lang-seg button {
  border: 0;
  background: transparent;
  padding: 5px 11px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.shell-main {
  flex: 1;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  flex-direction: column;
}

.shell-footer {
  margin-top: auto;
  padding: 22px 0 28px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  color: var(--muted);
}

@media (max-width: 900px) {
  .shell-header { padding: 0 20px; }
  .shell-header-inner { gap: 12px; }
  .shell-nav {
    flex: 1;
    min-width: 0;
    padding-right: 16px;
    -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 18px), transparent);
    mask-image: linear-gradient(90deg, #000 calc(100% - 18px), transparent);
  }
  .shell-main { padding: 0 20px; }
  .shell-brand-copy small { display: none; }
}
</style>
