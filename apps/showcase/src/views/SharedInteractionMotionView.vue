<script setup lang="ts">
import { computed, defineAsyncComponent, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Grid, MagicStick } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import 'element-plus/theme-chalk/el-icon.css'

const loadLibrary = () => import('../components/capabilities/EffectsLibrary.vue')
const loadWorkbench = () => import('../components/capabilities/CapabilityWorkbench.vue')
const EffectsLibrary = defineAsyncComponent(loadLibrary)
const CapabilityWorkbench = defineAsyncComponent(loadWorkbench)
type Registry = typeof import('../data/sharedCapabilities')

type StudioModule = 'library' | 'studio'

const { locale } = useI18n()
const route = useRoute()
const router = useRouter()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const registry = shallowRef<Registry>()
const registryFailed = shallowRef(false)
const requestedCapability = typeof route.query.capability === 'string' ? route.query.capability : ''
const explicitTab = route.query.tab === 'library' || route.query.tab === 'studio'
const defaultCapability = 'interaction-motion.lighting.lumen-rim'
const activeModule = ref<StudioModule>(explicitTab ? route.query.tab as StudioModule : requestedCapability ? 'studio' : 'library')
const selectedSubcategory = ref<string>('all')
const activeCapabilityId = ref(requestedCapability || defaultCapability)

const activeCapability = computed(() =>
  registry.value?.getCapabilityById(activeCapabilityId.value)
    ?? registry.value?.getCapabilityById(defaultCapability)
    ?? registry.value?.SHARED_CAPABILITIES[0],
)

async function loadRegistry() {
  registryFailed.value = false
  try {
    registry.value = await import('../data/sharedCapabilities')
    if (!explicitTab && requestedCapability && !registry.value.getCapabilityById(requestedCapability)
      && route.query.capability === requestedCapability && !route.query.tab) {
      activeModule.value = 'library'
    }
  } catch {
    registryFailed.value = true
  }
}

// The tab heading can render while the selected workspace and data are fetched.
void loadRegistry()
watch(activeModule, mode => {
  void (mode === 'studio' ? loadWorkbench() : loadLibrary()).catch(() => {})
}, { immediate: true })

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
  if (!registry.value?.getCapabilityById(id)) return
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
    if (typeof nextCap === 'string' && (registry.value?.getCapabilityById(nextCap) || !registry.value)) {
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
          <small>{{ registry?.SHARED_CAPABILITIES.length ?? '' }}</small>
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
      v-else-if="activeCapability"
      :capability="activeCapability"
      :initial-style="requestedStyle"
      @select-capability="openCapabilityInStudio"
    />
    <div v-else class="studio-loading" :aria-busy="!registryFailed">
      <span role="status">{{ registryFailed ? copy('工作台数据加载失败', 'Could not load the workspace data') : copy('正在加载工作台…', 'Loading the workspace…') }}</span>
      <button v-if="registryFailed" type="button" class="button" @click="loadRegistry">{{ copy('重试', 'Retry') }}</button>
    </div>
  </div>
</template>

<style scoped>
.studio-loading { min-block-size: 96px; color: var(--site-muted); }
.studio-module-seg small { min-inline-size: 2ch; text-align: center; }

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
