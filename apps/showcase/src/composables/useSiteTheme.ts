import { ref, watch } from 'vue'

export type SiteThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'veyra-site-theme-mode'

function readInitialMode(): SiteThemeMode {
  if (typeof window === 'undefined') return 'light'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore storage errors
  }
  return 'light'
}

const siteThemeMode = ref<SiteThemeMode>(readInitialMode())

function applyToDom(mode: SiteThemeMode) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.siteTheme = mode
}

applyToDom(siteThemeMode.value)

watch(siteThemeMode, next => {
  applyToDom(next)
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // ignore storage errors
  }
})

export function useSiteTheme() {
  function setSiteTheme(mode: SiteThemeMode) {
    siteThemeMode.value = mode
  }
  function toggleSiteTheme() {
    siteThemeMode.value = siteThemeMode.value === 'light' ? 'dark' : 'light'
  }
  return {
    siteThemeMode,
    setSiteTheme,
    toggleSiteTheme,
  }
}
