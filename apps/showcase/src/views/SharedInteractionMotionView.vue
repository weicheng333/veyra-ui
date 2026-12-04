<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Grid, MagicStick } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import '../styles/element-plus'
import '@veyra-ui/theme-soft-relief/components'

const EffectsLibrary = defineAsyncComponent(() => import('../components/capabilities/EffectsLibrary.vue'))
const CapabilityWorkbench = defineAsyncComponent(() => import('../components/capabilities/CapabilityWorkbench.vue'))
import {
  SHARED_CAPABILITIES,
  getCapabilityById,
  type SharedCapabilityRecord,
} from '../data/sharedCapabilities'

type StudioModule = 'library' | 'studio'

const { locale } = useI18n()
const route = useRoute()
const router = useRouter()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

function resolveInitialModule(): StudioModule {
  if (route.query.tab === 'library' || route.query.tab === 'studio') {
    return route.query.tab
  }
  if (typeof route.query.capability === 'string' && getCapabilityById(route.query.capability)) {
    return 'studio'
  }
  return 'library'
}

const activeModule = ref<StudioModule>(resolveInitialModule())
const selectedSubcategory = ref<string>('all')
const activeCapabilityId = ref<string>(
  typeof route.query.capability === 'string' && getCapabilityById(route.query.capability)
    ? route.query.capability
    : 'interaction-motion.lighting.lumen-rim',
)

const activeCapability = computed<SharedCapabilityRecord>(
  () => getCapabilityById(activeCapabilityId.value) ?? SHARED_CAPABILITIES[0]!,
)

const requestedStyle = computed(() => {
  const { theme, variant } = route.query
  if (theme === 'flat-glass') {
    if (variant === 'rose') return 'fg-rose'
    if (variant === 'polar-lavender') return 'fg-lavender'
    return 'fg-smoked'
  }
  if (theme === 'soft-relief' && variant === 'light') return 'sr-light'
  if (theme === 'soft-relief' && variant === 'dark') return 'sr-dark'
  return 'site-auto'
})

function switchModule(next: StudioModule) {
  activeModule.value = next
  router.replace({
    query: {
      ...route.query,
      tab: next,
      capability: activeCapabilityId.value,
    },
  })
}

function openCapabilityInStudio(id: string) {
  if (!getCapabilityById(id)) return
  activeCapabilityId.value = id
  activeModule.value = 'studio'
  router.replace({
    query: {
      ...route.query,
      tab: 'studio',
      capability: id,
    },
  })
}

watch(
  () => [route.query.tab, route.query.capability] as const,
  ([nextTab, nextCap]) => {
    if (typeof nextCap === 'string' && getCapabilityById(nextCap)) {
      activeCapabilityId.value = nextCap
    }
    if (nextTab === 'library' || nextTab === 'studio') {
      activeModule.value = nextTab
    }
  },
)
</script>

<template>
  <div class="motion-studio-page">
    <header class="studio-header">
      <div class="studio-header-copy">
        <span class="eyebrow">VEYRA MOTION STUDIO · <code>@veyra-ui/effects</code></span>
        <h1 class="title-nowrap">{{ copy('共享交互与动效', 'Interaction & Motion') }} <em>Studio</em></h1>
      </div>

      <nav class="billing-toggle studio-module-seg" role="tablist" :aria-label="copy('工作台功能模块', 'Studio modules')">
        <button
          type="button"
          role="tab"
          data-module-tab="library"
          :aria-selected="activeModule === 'library'"
          :class="{ active: activeModule === 'library' }"
          @click="switchModule('library')"
        >
          <VIcon aria-hidden="true"><Grid /></VIcon>
          <span>{{ copy('能力资源库', 'Effects Library') }}</span>
          <small>{{ SHARED_CAPABILITIES.length }}</small>
        </button>
        <button
          type="button"
          role="tab"
          data-module-tab="studio"
          :aria-selected="activeModule === 'studio'"
          :class="{ active: activeModule === 'studio' }"
          @click="switchModule('studio')"
        >
          <VIcon aria-hidden="true"><MagicStick /></VIcon>
          <span>{{ copy('动效设计工作台', 'Motion Studio') }}</span>
        </button>
      </nav>
    </header>

    <EffectsLibrary
      v-if="activeModule === 'library'"
      v-model:selected-subcategory="selectedSubcategory"
      @open-capability="openCapabilityInStudio"
    />

    <CapabilityWorkbench
      v-else
      :capability="activeCapability"
      :initial-style="requestedStyle"
      @select-capability="openCapabilityInStudio"
    />
  </div>
</template>

<style scoped>
.motion-studio-page {
  padding: 36px 0 64px;
}

.studio-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.studio-header-copy h1 {
  margin: 8px 0 0;
  font-size: clamp(28px, 3.2vw, 38px);
  line-height: 1.15;
  color: var(--fg);
}

.studio-header-copy em {
  font-style: normal;
  color: var(--accent);
}

.studio-module-seg {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 5px !important;
  border-radius: 16px !important;
}

.studio-module-seg button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border: 0;
  background: transparent;
  border-radius: 11px;
  font-size: 13px;
  font-weight: 550;
  cursor: pointer;
}

.studio-module-seg small {
  font-size: 11px;
  font-family: 'DM Mono', monospace;
  opacity: 0.72;
}
</style>
