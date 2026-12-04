<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, CollectionTag, MagicStick, Search, Star } from '@element-plus/icons-vue'
import { VButton } from '@veyra-ui/theme-soft-relief/button'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-icon.css'
import 'element-plus/theme-chalk/el-input.css'
import 'element-plus/theme-chalk/el-collapse-transition.css'
import { setLocale } from '../i18n'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/components'
import '@veyra-ui/theme-soft-relief/capabilities/css'
import { mountSoftReliefLumen } from '@veyra-ui/theme-soft-relief/engine'
import softReliefManifestJson from '@veyra-ui/theme-soft-relief/manifest'
import softReliefCapManifest from '@veyra-ui/theme-soft-relief/capabilities/manifest'
import ThemeDetailSidebar from '../components/ThemeDetailSidebar.vue'
import ThemeTaxonomySection from '../components/ThemeTaxonomySection.vue'
import VeyraConfigProvider from '../components/VeyraConfigProvider.vue'

const DeferredSource = defineAsyncComponent(() => import('../components/DeferredSource.vue'))
const NavTabsExample = defineAsyncComponent(() => import('../components/examples/soft-relief/NavTabsExample.vue'))
const SelectExample = defineAsyncComponent(() => import('../components/examples/soft-relief/SelectExample.vue'))
const submitSearchSource = () => import('../components/examples/soft-relief/SubmitSearch.vue?raw').then(module => module.default)
const lumenSearchSource = () => import('../components/examples/soft-relief/LumenSearch.vue?raw').then(module => module.default)
const navTabsSource = () => import('../components/examples/soft-relief/NavTabsExample.vue?raw').then(module => module.default)
const commandPaletteSource = () => import('../components/examples/soft-relief/CommandPaletteExample.vue?raw').then(module => module.default)

const MaterialShowcaseContainer = defineAsyncComponent(() => import('../components/MaterialShowcaseContainer.vue'))
const AssetMetaBadges = defineAsyncComponent(() => import('../components/AssetMetaBadges.vue'))
const AssetRelationshipsList = defineAsyncComponent(() => import('../components/AssetRelationshipsList.vue'))
const ShowcaseExample = defineAsyncComponent(() => import('../components/ShowcaseExample.vue'))
const CodeBlock = defineAsyncComponent(() => import('../components/CodeBlock.vue'))

const SoftReliefFoundations = defineAsyncComponent(() => import('../components/SoftReliefFoundations.vue'))
const SoftReliefCatalogExample = defineAsyncComponent(() => import('../components/SoftReliefCatalogExample.vue'))
const SoftReliefPageTemplates = defineAsyncComponent(() => import('../components/SoftReliefPageTemplates.vue'))
const ThemeQuickStart = defineAsyncComponent(() => import('../components/ThemeQuickStart.vue'))
const ThemeAiRulesDrawer = defineAsyncComponent(() => import('../components/ThemeAiRulesDrawer.vue'))
const SubmitSearch = defineAsyncComponent(() => import('../components/examples/soft-relief/SubmitSearch.vue'))
const CommandPaletteExample = defineAsyncComponent(() => import('../components/examples/soft-relief/CommandPaletteExample.vue'))
const LumenSearch = defineAsyncComponent(() => import('../components/examples/soft-relief/LumenSearch.vue'))
const ThemeInteractionMotionSection = defineAsyncComponent(() => import('../components/capabilities/ThemeInteractionMotionSection.vue'))
import { provideTaxonomySelection } from '../composables/useTaxonomySelection'
import type { buildSidebarGroupsForAdaptedCapabilities } from '../data/sharedCapabilities'
import {
  activeSectionsForManifest, withComponentCatalog,
  buildSidebarGroupsForCategory,
  resolveSectionForManifest,
  type ThemeManifest,
} from '../data/themeTaxonomy'

const { locale } = useI18n()
const route = useRoute()
const router = useRouter()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const manifest = withComponentCatalog(softReliefManifestJson as ThemeManifest)
const scopeEl = ref<HTMLElement | null>(null)
const kitHeader = ref<HTMLElement | null>(null)
const kitHeaderHeight = ref(90)
let kitHeaderObserver: ResizeObserver | undefined

// Strictly isolated local theme mode (NEVER mutates outer Showcase siteThemeMode!)
const themeMode = ref<'light' | 'dark'>('dark')
const aiRulesOpen = ref(false)
const aiRulesLoaded = ref(false)
function openAiRules() {
  aiRulesLoaded.value = true
  aiRulesOpen.value = true
  void loadDetailAssets('full')
}
function toggleTheme() {
  themeMode.value = themeMode.value === 'light' ? 'dark' : 'light'
}

let lumenHandle: ReturnType<typeof mountSoftReliefLumen> | null = null


// Interactive demo states for authentic Margin components
const activeTab = ref<'overview' | 'orders' | 'downloads'>('overview')
const activeAccess = ref('paid')
const activeFilter = ref('all')
const liked = ref(true)
const saved = ref(false)
const langDemo = ref<'ZH' | 'EN'>('ZH')
const epRole = ref('admin')

const themePresets = softReliefCapManifest.allPresets
const adaptedMotionCount = Object.keys(themePresets).length
const sections = activeSectionsForManifest(manifest).map(entry => ({
  id: entry.id,
  zh: entry.zh,
  en: entry.en,
  count: entry.id === 'interaction-motion' ? adaptedMotionCount : entry.count,
}))
const section = computed(() =>
  route.query.section === 'quick-start'
    ? 'quick-start'
    : resolveSectionForManifest(manifest, route.query.section, route.hash),
)

function switchSection(id: string) {
  router.push({ name: 'soft-relief-components', query: { section: id } })
}

function toggleGlobalLocale() {
  setLocale(locale.value === 'zh-CN' ? 'en-US' : 'zh-CN')
}

const search = ref('')
const subcategory = ref('all')
const selectedAnchorId = computed(() => {
  if (section.value === 'quick-start' || section.value === 'interaction-motion') return ''
  const raw = Array.isArray(route.query.item) ? route.query.item[0] : route.query.item
  if (typeof raw === 'string' && raw.trim()) return raw.trim()
  if (route.hash && route.hash.startsWith('#')) return route.hash.slice(1)
  return ''
})
function selectAsset(anchorId: string) {
  const nextQuery: Record<string, string> = { section: section.value }
  if (anchorId) nextQuery.item = anchorId
  router.replace({ name: 'soft-relief-components', query: nextQuery, hash: '' })
}

function clearSelection() {
  selectAsset('')
}

provideTaxonomySelection({
  selectedAnchorId,
  subcategory,
  selectAsset,
  clearSelection,
})

// Full upstream styles must be present before rendering a demo or floating drawer.
const fullDetailAssets = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const inputDetailAssets = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const detailAssetKind = computed(() => {
  if (!selectedAnchorId.value) return
  return section.value === 'components' && selectedAnchorId.value === 'components-input-search' ? 'input' : 'full'
})
const detailAssets = computed(() =>
  detailAssetKind.value === 'input' && fullDetailAssets.value !== 'ready' ? inputDetailAssets.value : fullDetailAssets.value,
)
const motionSidebarBuilder = shallowRef<typeof buildSidebarGroupsForAdaptedCapabilities>()

async function loadDetailAssets(kind = detailAssetKind.value) {
  if (!kind || fullDetailAssets.value === 'ready') return
  const status = kind === 'input' ? inputDetailAssets : fullDetailAssets
  if (status.value === 'ready' || status.value === 'loading') return
  status.value = 'loading'
  try {
    await Promise.all([
      kind === 'input' ? import('../styles/soft-relief-input-details.css') : import('../styles/element-plus'),
      import('../styles/soft-relief-demo-polish.css'),
    ])
    status.value = 'ready'
  } catch {
    status.value = 'error'
  }
}

watch(detailAssetKind, kind => void loadDetailAssets(kind), { immediate: true })

watch(section, async value => {
  if (value !== 'interaction-motion' || motionSidebarBuilder.value) return
  try {
    const motionData = await import('../data/sharedCapabilities')
    motionSidebarBuilder.value = motionData.buildSidebarGroupsForAdaptedCapabilities
  } catch {
    // The main motion panel has its own loader; an optional directory should not block it.
  }
}, { immediate: true })

const sidebarGroups = computed(() =>
  section.value === 'quick-start'
    ? []
    : section.value === 'interaction-motion'
      ? motionSidebarBuilder.value?.(themePresets, locale.value) ?? []
      : buildSidebarGroupsForCategory(manifest, section.value, locale.value),
)

function applyRootTheme() {
  const root = document.documentElement
  root.dataset.veyraTheme = 'soft-relief'
  root.dataset.theme = themeMode.value
}
watch(themeMode, applyRootTheme, { flush: 'post' })

onMounted(() => {
  applyRootTheme()
  if (kitHeader.value) {
    kitHeaderObserver = new ResizeObserver(() => {
      kitHeaderHeight.value = kitHeader.value?.offsetHeight ?? 90
    })
    kitHeaderObserver.observe(kitHeader.value)
  }
  if (scopeEl.value) {
    lumenHandle = mountSoftReliefLumen(scopeEl.value)
  }
})

watch([section, search, subcategory, selectedAnchorId], async () => {
  await nextTick()
  lumenHandle?.refresh()
})

watch(section, () => {
  search.value = ''
  subcategory.value = 'all'
})

onBeforeUnmount(() => {
  const root = document.documentElement
  if (root.dataset.veyraTheme === 'soft-relief') {
    delete root.dataset.veyraTheme
    delete root.dataset.theme
  }
  kitHeaderObserver?.disconnect()
  lumenHandle?.destroy()
  lumenHandle = null
})

const matRaisedCode = `<div class="mg-soft-raised">Porcelain / Raised Surface</div>`
const matRecessedCode = `<div class="mg-recessed">Recessed Input / Track Well</div>`
const matFrostedCode = `<header class="mg-frosted">18px Blur Sticky Header</header>`
const matPanelCode = `<div class="mg-panel">Opaque Dialog / Menu Panel</div>`

const mgSelectCode = `<script setup lang="ts">
import { ref } from 'vue'
import { VSelect, VOption, VButton } from '@veyra-ui/theme-soft-relief'

const role = ref('admin')
<\/script>

<template>
  <VSelect v-model="role" style="width: 240px" placeholder="Select role">
    <VOption label="Administrator" value="admin" />
    <VOption label="Design Maintainer" value="editor" />
    <VOption label="Read-only Viewer" value="viewer" />
  </VSelect>
  <VButton type="primary">Primary</VButton>
  <VButton>Default</VButton>
</template>`

const mgTabsCode = `<div class="auth-tabs" role="tablist">
  <button type="button" role="tab" aria-selected="true">Overview</button>
  <button type="button" role="tab" aria-selected="false">Orders</button>
  <button type="button" role="tab" aria-selected="false">Downloads</button>
</div>`

const mgAccordionCode = `<div class="portal-faq">
  <div class="portal-faq-list">
    <details open>
      <summary>How does Lumen interpolate light and dark modes?</summary>
      <p>A second-order spring drives --p (0→1) while color-mix interpolates every token continuously.</p>
    </details>
    <details>
      <summary>Does it respect prefers-reduced-motion?</summary>
      <p>Yes, springs snap immediately and CSS transitions disable cleanly.</p>
    </details>
  </div>
</div>`

const mgBadgeCode = `<span class="series-category">AI SKILLS</span>
<span class="portal-price" data-price-state="membership">Membership</span>
<span class="portal-free-tag">Free Access</span>
<span class="account-badge">Verified</span>`

const mgStepIndicatorCode = `<ol class="flow-steps">
  <li data-done><b>1</b><span>Choose Plan</span></li>
  <li aria-current="step"><b>2</b><span>Verify Payment</span></li>
  <li><b>3</b><span>Unlock Access</span></li>
</ol>`

const mgThemeSwitchCode = `<!-- Mounts Lumen engine & drives data-theme="light | dark" on <html> -->
<button
  type="button"
  role="switch"
  data-theme-toggle
  :aria-checked="themeMode === 'dark'"
  aria-label="Toggle light and dark mode"
  @click="toggleTheme"
/>`

const mgLanguageSwitchCode = `<button type="button" class="language-toggle" @click="toggleLocale">
  ZH
</button>`



const mgCapabilityCardCode = `<div class="capability-grid mg-glow-pad">
  <button type="button" class="capability">
    <div class="capability-copy"><strong>AI Skills</strong><span>48 PACKS</span></div>
  </button>
  <button type="button" class="capability">
    <div class="capability-copy"><strong>Design Kits</strong><span>16 KITS</span></div>
  </button>
</div>`

const mgCardThemeCode = `<!-- Pure Soft Relief Resource Card Shell (.portal-card) -->
<article class="portal-card">
  <div class="portal-cover">Soft Relief Pack</div>
  <div class="portal-card-info">
    <h3 class="portal-card-title">Soft Relief UI Kit</h3>
    <div class="portal-card-footer">
      <span class="series-category">UI KIT</span>
      <span class="portal-price" data-price-state="membership">PRO</span>
    </div>
  </div>
</article>`
const mgCardEffectCode = `// Optional: attach @veyra-ui/effects/lumen-rim externally to the card
import '@veyra-ui/effects/lumen-rim.css'
import { attachLumenRim } from '@veyra-ui/effects/lumen-rim'

const detach = attachLumenRim(cardEl, { glowColor: '#ff9e12', haloScale: 0.65, span: 0.1, wash: 0.45 })`

const mgSidebarThemeCode = `<!-- Pure Soft Relief Grouped Filter Sidebar (.portal-filters) -->
<aside class="portal-filters">
  <div class="portal-filter-group">
    <h3>Category</h3>
    <div class="category-filters">
      <button type="button" class="filter active">All categories<span>348</span></button>
      <button type="button" class="filter">UI &amp; Product<span>100</span></button>
    </div>
  </div>
</aside>`
</script>

<template>
  <VeyraConfigProvider>
    <div ref="scopeEl" class="veyra-soft-relief mg-global-kit" :data-theme="themeMode">
    <!-- Full-screen Native Soft Relief Sticky Header -->
    <header ref="kitHeader" class="site-header mg-kit-header">
      <div class="mg-kit-header-inner">
        <div class="mg-kit-brand">
          <RouterLink to="/themes" class="button mg-back-btn">
            <VIcon :size="14" aria-hidden="true"><ArrowLeft /></VIcon>
            <span>{{ copy('主题目录', 'Themes') }}</span>
          </RouterLink>
          <span class="mg-brand-divider" aria-hidden="true"></span>
          <strong class="mg-brand-mark">{{ copy('柔感浮雕', 'Soft Relief') }}<span>.</span></strong>
        </div>

        <!-- Soft Relief Recessed Segmented Category Switcher -->


        <div class="nav-actions mg-kit-actions">
          
          <span class="mg-mode-pill">{{ themeMode === 'light' ? copy('浅色瓷感', 'Light') : copy('深色暗夜', 'Dark') }}</span>
          <button
            type="button"
            role="switch"
            data-theme-toggle
            :aria-checked="themeMode === 'dark'"
            :aria-label="copy('切换本主题浅色与深色模式', 'Toggle Soft Relief light and dark mode')"
            @click="toggleTheme"
          />
          <VButton size="small" class="language-toggle" @click="toggleGlobalLocale">
            {{ locale === 'zh-CN' ? 'EN' : '中' }}
          </VButton>
        </div>
      </div>
    </header>

    <main id="main-content" class="mg-kit-container" tabindex="-1">
      <div class="kit-content-toolbar">
        <nav class="billing-toggle mg-section-segmented" :aria-label="copy('柔感浮雕分类导航', 'Soft Relief taxonomy sections')">
          <button
            v-for="entry in sections"
            :key="entry.id"
            type="button"
            :class="{ active: section === entry.id }"
            :aria-current="section === entry.id ? 'page' : undefined"
            @click="switchSection(entry.id)"
          >
            <span>{{ copy(entry.zh, entry.en) }}</span>
            <small>{{ entry.count }}</small>
          </button>
          <button
            type="button"
            :class="{ active: section === 'quick-start' }"
            :aria-current="section === 'quick-start' ? 'page' : undefined"
            @click="switchSection('quick-start')"
          >
            <span>{{ copy('快速开始', 'Quick Start') }}</span>
          </button>
        </nav>
        <VButton size="small" class="mg-ai-rules-btn" :aria-busy="aiRulesOpen && fullDetailAssets === 'loading'"
          @click="openAiRules">
          <VIcon aria-hidden="true"><MagicStick /></VIcon>
          <span>{{ copy('AI 接入', 'AI Setup') }}</span>
        </VButton>
      </div>


      <ThemeAiRulesDrawer
        v-if="aiRulesLoaded && fullDetailAssets === 'ready'"
        v-model="aiRulesOpen"
        theme-id="soft-relief"
        theme-name-zh="柔感浮雕"
        theme-name-en="Soft Relief"
        default-palette="light"
        :palettes="['light', 'dark']"
      />
      <div v-if="aiRulesOpen && fullDetailAssets === 'error'" role="status">
        {{ copy('接入指南加载失败', 'Could not load the AI guide') }}
        <VButton size="small" @click="loadDetailAssets('full')">{{ copy('重试', 'Retry') }}</VButton>
      </div>
      <ThemeQuickStart v-if="section === 'quick-start'" theme-id="soft-relief" variant="soft-relief" />
      <ThemeDetailSidebar
        v-else
        v-model:search="search"
        v-model:subcategory="subcategory"
        variant="soft-relief"
        :groups="sidebarGroups"
        :section="section"
        :style="{ '--kit-sticky-top': kitHeaderHeight + 'px' }"
      >
        <div v-if="detailAssetKind && detailAssets !== 'ready'" class="mg-detail-loading"
          :aria-busy="detailAssets === 'loading'">
          <span role="status">{{ detailAssets === 'error' ? copy('加载失败', 'Could not load') : copy('正在加载…', 'Loading…') }}</span>
          <VButton v-if="detailAssets === 'error'" size="small" @click="loadDetailAssets()">{{ copy('重试', 'Retry') }}</VButton>
        </div>
        <div v-else class="mg-content">
          <!-- 1. Foundations -->
          <SoftReliefFoundations
            v-if="section === 'foundations'" :manifest="manifest" :search="search" :mode="themeMode"
          />

          <!-- 5. Page Templates (L4 Scene + Blocks Source Inspector) -->
          <SoftReliefPageTemplates
            v-else-if="section === 'page-templates'"
            :manifest="manifest"
            :search="search"
          />

          <!-- 2. Pure Static Visual Materials (data-lk-off: ZERO interactive streaming glow!) -->
          <div v-else-if="section === 'materials'" data-lk-off>
            <ThemeTaxonomySection
              :manifest="manifest"
              category="materials"
              :search="search"
              surface-variant="soft-relief"
              lead-zh="纯粹的静态表面光学层次配方（无任何动态流光或悬停位移）：切换右上角点阵开关可观察浅色瓷感与深色半透明凸起的静态受光与阴影结构。"
              lead-en="Pure static surface optical recipes (zero hover motion or streaming rim light): toggle Light/Dark to inspect static specular lips and depth shadows."
            >
              <template #asset-materials.soft-raised="{ asset, relations }">
                <MaterialShowcaseContainer presentation="demo" :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading>
                    <div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div>
                  </template>
                  <div class="mg-mat-backdrop">
                    <div class="mg-soft-raised mg-mat-sample">
                      <span class="mg-mat-tag">A · SOFT RAISED</span>
                      <strong>{{ copy('瓷感／半透明凸起表面 (.mg-soft-raised)', 'Soft / Raised Embossed (.mg-soft-raised)') }}</strong>
                      <p>{{ copy('顶部 1.5px 受光内高光唇边与柔和双层环境投影，承载按钮、筛选胶囊与独立卡片。', '1.5px top specular inner lip paired with soft ambient drop shadows for buttons, pills, and cards.') }}</p>
                    </div>
                  </div>
                  <p class="mg-item-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code><CodeBlock title="Soft Raised CSS" :code="matRaisedCode" /></template>
                </MaterialShowcaseContainer>
              </template>

              <template #asset-materials.recessed="{ asset, relations }">
                <MaterialShowcaseContainer presentation="demo" :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading>
                    <div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div>
                  </template>
                  <div class="mg-mat-backdrop">
                    <div class="mg-recessed mg-mat-sample">
                      <span class="mg-mat-tag">B · RECESSED WELL</span>
                      <strong>{{ copy('内凹压入槽位 (.mg-recessed)', 'Recessed Well (.mg-recessed)') }}</strong>
                      <p>{{ copy('上缘内投暗影与下缘反光形成向内凹陷深度，专用于搜索栏、分段控制器轨道与开关底座。', 'Top inner shadow and bottom catch-light create inward relief for inputs, segmented tracks, and switch wells.') }}</p>
                    </div>
                  </div>
                  <p class="mg-item-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code><CodeBlock title="Recessed Well CSS" :code="matRecessedCode" /></template>
                </MaterialShowcaseContainer>
              </template>

              <template #asset-materials.frosted="{ asset, relations }">
                <MaterialShowcaseContainer presentation="demo" :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading>
                    <div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div>
                  </template>
                  <div class="mg-mat-backdrop has-pattern">
                    <div class="mg-frosted mg-mat-sample">
                      <span class="mg-mat-tag">C · FROSTED GLASS</span>
                      <strong>{{ copy('18px 磨砂玻璃表面 (.mg-frosted)', 'Frosted Glass (.mg-frosted)') }}</strong>
                      <p>{{ copy('68% 画布混色叠加 18px 高斯模糊与 1.2x 饱和度提升，专用于吸顶导航栏。', '68% canvas mix with 18px blur and 1.2x saturation boost reserved for sticky navigation bars.') }}</p>
                    </div>
                  </div>
                  <p class="mg-item-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code><CodeBlock title="Frosted Glass CSS" :code="matFrostedCode" /></template>
                </MaterialShowcaseContainer>
              </template>

              <template #asset-materials.panel="{ asset, relations }">
                <MaterialShowcaseContainer presentation="demo" :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading>
                    <div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div>
                  </template>
                  <div class="mg-mat-backdrop">
                    <div class="mg-panel mg-mat-sample">
                      <span class="mg-mat-tag">D · SOLID PANEL</span>
                      <strong>{{ copy('高对比实色面板 (.mg-panel)', 'Solid Panel (.mg-panel)') }}</strong>
                      <p>{{ copy('不透明纯净面板基底，用于模态对话框、下拉菜单与命令面板，避免多层模糊叠加。', 'Opaque high-legibility surface for dialogs, dropdowns, and command palettes.') }}</p>
                    </div>
                  </div>
                  <p class="mg-item-desc">{{ copy(asset.purpose.zh, asset.purpose.en) }}</p>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code><CodeBlock title="Solid Panel CSS" :code="matPanelCode" /></template>
                </MaterialShowcaseContainer>
              </template>
            </ThemeTaxonomySection>
          </div>

          <!-- 3. Interaction & Motion (Card Grid adapting all 21 @veyra-ui/effects capabilities!) -->
          <ThemeInteractionMotionSection
            v-else-if="section === 'interaction-motion'"
            :manifest="manifest"
            theme-id="soft-relief"
            :theme-variant="themeMode"
            surface-variant="soft-relief"
            :search="search"
            :direct-capability-ids="softReliefCapManifest.directCapabilities"
            :all-presets="themePresets"
            :primary-color-override="themeMode === 'dark' ? '#6c78ff' : '#ff9e12'"
            :secondary-color-override="themeMode === 'dark' ? '#c5ccff' : '#ffe2ad'"
            lead-zh="面向柔感浮雕（Soft Relief）定制适配的全部 21 项共享交互动效卡片资源库：悬停卡片即可在当前浅色/深色模式下实时体验动效，点击进入工作台深度调参。"
            lead-en="All 21 shared capabilities tailored for Soft Relief in an interactive card grid: hover to run live in the current Light/Dark mode, or click to fine-tune in Motion Studio."
          />

          <!-- 4. L3 Universal Soft Relief Components -->
          <div v-else>
            <ThemeTaxonomySection
              :manifest="manifest"
              category="components"
              :search="search"
              surface-variant="soft-relief"
              lead-zh="完整标准组件目录与柔感浮雕原创示例；浅色和深色使用同一组件封装。"
              lead-en="Complete standard component examples and original Soft Relief compositions in both modes."
            >
              <!-- Selection: Element Plus Select Adapter -->
              <template #asset-components.nav-tabs="{ asset }">
                <MaterialShowcaseContainer :id="asset.anchorId" :detail-asset="asset" :data-asset-id="asset.id">
                  <ShowcaseExample class="showcase-example--inset" :title="copy('页面导航', 'Page navigation')">
                    <NavTabsExample :english="locale !== 'zh-CN'" />
                    <template #source><DeferredSource :load="navTabsSource" /></template>
                  </ShowcaseExample>
                </MaterialShowcaseContainer>
              </template>

              <template #asset-components.selection.select="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id" :detail-asset="asset" :demo-title="copy('主题特色示例 · 下拉选择与按钮', 'Featured · Select & actions')">
                  <SelectExample v-model="epRole" />
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgSelectCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Input: Search Input -->
              <template #asset-components.input-search="{ asset }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id" :detail-asset="asset">
                  <section class="mg-search-examples" :aria-label="copy('搜索输入框示例', 'Search input examples')">

                    <ShowcaseExample :title="copy('复合型输入框', 'Compound input')">
                      <div class="mg-search-stage"><SubmitSearch embedded :label="copy('搜索', 'Search')" :placeholder="copy('搜索关键词…', 'Search keywords…')" /></div>
                      <template #source><DeferredSource :load="submitSearchSource" /></template>
                    </ShowcaseExample>
                    <ShowcaseExample :title="copy('焦点追光', 'Caret tracking')">
                      <div class="mg-search-stage mg-search-stage--lumen"><LumenSearch embedded :english="locale !== 'zh-CN'" :label="copy('搜索', 'Search')" :placeholder="copy('搜索关键词…', 'Search keywords…')" /></div>
                      <template #source><DeferredSource :load="lumenSearchSource" /></template>
                    </ShowcaseExample>
                  </section>
                  <template #api>
                    <ul class="mg-search-reference">
                      <li><code>VInput</code> / <code>VButton</code> — {{ copy('复合搜索复用主题组件与 append 插槽。', 'Compound search uses themed components and the append slot.') }}</li>
                      <li><code>caretGlow</code> — {{ copy('保留可配置焦点追光。', 'Configurable caret tracking remains available.') }}</li>
                    </ul>
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Navigation: Tabs -->
              <template #asset-components.tabs="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id" :detail-asset="asset" :demo-title="copy('主题特色示例 · 分段标签页', 'Featured · Segmented tabs')">
                  <div class="auth-tabs" role="tablist" style="display: inline-flex; gap: 4px">
                    <button type="button" role="tab" style="padding: 8px 16px; border: 0; background: transparent; cursor: pointer" :aria-selected="activeTab === 'overview'" @click="activeTab = 'overview'">{{ copy('账号概览', 'Overview') }}</button>
                    <button type="button" role="tab" style="padding: 8px 16px; border: 0; background: transparent; cursor: pointer" :aria-selected="activeTab === 'orders'" @click="activeTab = 'orders'">{{ copy('订单记录', 'Orders') }}</button>
                    <button type="button" role="tab" style="padding: 8px 16px; border: 0; background: transparent; cursor: pointer" :aria-selected="activeTab === 'downloads'" @click="activeTab = 'downloads'">{{ copy('已购下载', 'Downloads') }}</button>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgTabsCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Data Display: Collapse / Accordion -->
              <template #asset-components.accordion="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id" :detail-asset="asset" :demo-title="copy('主题特色示例 · 折叠面板', 'Featured · Accordion')">
                  <div class="portal-faq" style="margin-inline: 0; max-width: 640px">
                    <div class="portal-faq-list">
                      <details open>
                        <summary>{{ copy('Lumen 浅色与深色是如何平滑过渡的？', 'How does Lumen interpolate light and dark modes?') }}</summary>
                        <p>{{ copy('通过二阶阻尼弹簧实时驱动 CSS 变量 --p (0→1)，所有颜色与投影经 color-mix 连续插值。', 'A second-order spring drives --p (0→1) while color-mix interpolates every token continuously.') }}</p>
                      </details>
                      <details>
                        <summary>{{ copy('支持减弱动效（prefers-reduced-motion）吗？', 'Does it respect prefers-reduced-motion?') }}</summary>
                        <p>{{ copy('支持，减弱动效开启时弹簧立即收敛且关闭过渡动画。', 'Yes, springs snap immediately and CSS transitions disable cleanly.') }}</p>
                      </details>
                    </div>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgAccordionCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Data Display: Badge -->
              <template #asset-components.badge="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id" :detail-asset="asset" :demo-title="copy('主题特色示例 · 状态徽标', 'Featured · Status badges')">
                  <div class="mg-row">
                    <span class="series-category">AI SKILLS</span>
                    <span class="portal-price" data-price-state="membership">{{ copy('会员专享', 'Membership') }}</span>
                    <span class="portal-free-tag" style="margin: 0">{{ copy('免费开放', 'Free Access') }}</span>
                    <span class="account-badge">{{ copy('已核验', 'Verified') }}</span>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgBadgeCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Feedback: Step Indicator -->
              <template #asset-components.step-indicator="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id" :detail-asset="asset" :demo-title="copy('主题特色示例 · 购买步骤条', 'Featured · Checkout steps')">
                  <ol class="flow-steps" style="max-width: 540px; margin: 0">
                    <li data-done><b>1</b><span>{{ copy('选择方案', 'Choose Plan') }}</span></li>
                    <li aria-current="step"><b>2</b><span>{{ copy('核验支付', 'Verify Payment') }}</span></li>
                    <li><b>3</b><span>{{ copy('解锁下载', 'Unlock Access') }}</span></li>
                  </ol>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgStepIndicatorCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- System: Theme Switcher -->
              <template #asset-components.theme-switch="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading><div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div></template>
                  <div class="mg-row mg-glow-pad">
                    <button type="button" role="switch" data-theme-toggle :aria-checked="themeMode === 'dark'" :aria-label="copy('切换浅色与深色模式', 'Toggle light and dark mode')" @click="toggleTheme" />
                    <span class="mg-mode-pill">{{ copy(`内凹槽位 + 速度拉伸滑块 + 点阵月亮/太阳变形（当前本页模式：${themeMode}）`, `Recessed well + velocity stretch + dot-morph (${themeMode})`) }}</span>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgThemeSwitchCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- System: Language Switcher -->
              <template #asset-components.language-switch="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading><div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div></template>
                  <div class="mg-glow-pad">
                    <button type="button" class="language-toggle" @click="langDemo = langDemo === 'ZH' ? 'EN' : 'ZH'">{{ langDemo }}</button>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgLanguageSwitchCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- System: Command Palette -->
              <template #asset-components.command-palette="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading><div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div></template>
                  <CommandPaletteExample :english="locale !== 'zh-CN'" @theme-change="themeMode = $event" />
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <DeferredSource :load="commandPaletteSource" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Portal Resource Card -->
              <template #asset-components.portal-card="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading><div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div></template>
                  <div class="mg-glow-pad">
                    <article class="portal-card" style="max-width: 300px">
                      <div class="portal-cover mg-cover-demo"><span class="skill-free-badge">FREE</span>Soft Relief Pack</div>
                      <div class="portal-card-info">
                        <div class="portal-title-row">
                          <h3 class="portal-card-title"><button type="button">柔感浮雕微拟物设计组件包</button></h3>
                          <button type="button" class="save-button" :aria-label="copy('收藏', 'Save')" :aria-pressed="saved" @click="saved = !saved"><VIcon :size="16"><CollectionTag /></VIcon></button>
                        </div>
                        <div class="portal-card-footer">
                          <div class="portal-card-pricing"><span class="series-category">UI KIT</span><span class="portal-price" data-price-state="membership">PRO</span></div>
                          <div class="portal-card-reactions">
                            <button type="button" class="like-button" :aria-label="copy('点赞', 'Like')" :aria-pressed="liked" @click="liked = !liked"><VIcon :size="14"><Star /></VIcon><span>128</span></button>
                          </div>
                        </div>
                      </div>
                    </article>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :tabs="[
                      { label: copy('卡片结构 (HTML)', 'Card Markup'), code: mgCardThemeCode },
                      { label: copy('外接光影特效 (Lumen Rim)', 'Optional Lumen Rim'), code: mgCardEffectCode },
                    ]" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Capability Card -->
              <template #asset-components.capability-card="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading><div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div></template>
                  <div class="capability-grid mg-glow-pad" style="grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); margin-top: 0">
                    <button type="button" class="capability">
                      <div class="capability-copy"><strong>AI Skills</strong><span>48 PACKS</span></div>
                    </button>
                    <button type="button" class="capability">
                      <div class="capability-copy"><strong>Design Kits</strong><span>16 KITS</span></div>
                    </button>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :code="mgCapabilityCardCode" />
                  </template>
                </MaterialShowcaseContainer>
              </template>

              <!-- Catalog Filter Sidebar -->
              <template #asset-components.catalog-filter="{ asset, relations }">
                <MaterialShowcaseContainer :id="asset.anchorId" class="component-anchor mg-item-card" :data-asset-id="asset.id">
                  <template #heading><div class="mg-item-head"><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4><AssetMetaBadges :asset="asset" /></div></template>
                  <div class="mg-glow-pad">
                    <aside class="portal-filters mg-sidebar-demo" :aria-label="copy('目录筛选侧边栏', 'Catalog filter sidebar')">
                      <div class="portal-filter-group">
                        <h3>{{ copy('权限 / Access', 'Access') }}</h3>
                        <div class="category-filters">
                          <button
                            v-for="item in [{ id: 'all', label: 'All skills', n: 397 }, { id: 'paid', label: 'Paid', n: 348 }, { id: 'free', label: 'Free', n: 49 }, { id: 'latest', label: 'Latest', n: 9 }]"
                            :key="item.id"
                            type="button"
                            class="filter"
                            :class="{ active: activeAccess === item.id }"
                            @click="activeAccess = item.id"
                          >
                            {{ item.label }}<span>{{ item.n }}</span>
                          </button>
                        </div>
                      </div>
                      <div class="portal-filter-group">
                        <h3>{{ copy('分类 / Category', 'Category') }}</h3>
                        <div class="category-filters">
                          <button
                            v-for="cat in [{ id: 'all', label: 'All categories', n: 348 }, { id: 'ui', label: 'UI & Product', n: 100 }, { id: 'video', label: 'Video & Motion', n: 82 }, { id: 'data', label: 'Data & Charts', n: 78 }, { id: 'cards', label: 'Cards & Grids', n: 60 }, { id: 'type', label: 'Typography', n: 28 }]"
                            :key="cat.id"
                            type="button"
                            class="filter"
                            :class="{ active: activeFilter === cat.id }"
                            @click="activeFilter = cat.id"
                          >
                            {{ cat.label }}<span>{{ cat.n }}</span>
                          </button>
                        </div>
                      </div>
                    </aside>
                  </div>
                  <template #spec><AssetRelationshipsList :relations="relations" /></template>
                  <template #code>
                    <CodeBlock :tabs="[
                      { label: copy('纯主题结构 (Pure Theme)', 'Pure Theme HTML'), code: mgSidebarThemeCode },
                    ]" />
                  </template>
                </MaterialShowcaseContainer>
              </template>
              <template #asset="{ asset }">
                <SoftReliefCatalogExample :asset="asset" :mode="themeMode" />
              </template>
            </ThemeTaxonomySection>
          </div>
        </div>
      </ThemeDetailSidebar>
    </main>
    </div>
  </VeyraConfigProvider>
</template>

<style scoped>
.mg-detail-loading { min-block-size: 96px; display: flex; align-items: center; gap: 12px; }

.kit-content-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-block-end: 24px; }
.kit-content-toolbar > nav { order: 0; min-inline-size: 0; max-inline-size: 100%; overflow-x: auto; scrollbar-width: none; }
.kit-content-toolbar > :last-child { order: 1; margin-inline-start: auto; flex-shrink: 0; }
@media (max-width: 640px) { .kit-content-toolbar > nav { flex-basis: 100%; } }

.mg-global-kit {
  min-height: 100vh;
  width: 100%;
  overflow-x: clip;
  --kit-sticky-top: 90px;
}

.mg-kit-header {
  position: sticky;
  top: 0;
  z-index: 45;
  padding: 0 36px;
}

.mg-kit-header-inner {
  max-width: 1440px;
  margin: 0 auto;
  min-height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.mg-kit-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.mg-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
}

.mg-brand-divider {
  width: 1px;
  height: 18px;
  background: var(--line);
}

.mg-brand-mark {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--fg);
}

.mg-brand-mark span {
  color: var(--lk-glow);
}

.mg-section-segmented {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px !important;
  border-radius: 15px !important;
  overflow: visible;
}

.mg-section-segmented button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 0;
  background: transparent;
  border-radius: 11px;
  font-size: 13px;
  font-weight: 550;
  white-space: nowrap;
  cursor: pointer;
}

.mg-section-segmented button small {
  font-size: 11px;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}

.mg-kit-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mg-mode-pill {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--muted);
}

.mg-kit-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 32px 48px 72px;
}

.mg-hero {
  margin: 4px 0 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
}
.mg-hero h1 {
  margin: 0 0 8px;
  font-size: clamp(26px, 3.2vw, 38px);
  line-height: 1.15;
  color: var(--fg);
}

.mg-lead {
  margin: 0;
  max-width: 60ch;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.7;
}

.mg-content {
  min-width: 0;
  overflow: visible;
}

.mg-item-card {
  padding: 22px 0;
  border-block-start: 1px solid var(--line);
  overflow: visible;
}

.mg-item-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.mg-item-head h4 {
  margin: 0;
  font-size: 16px;
  color: var(--fg);
}

.mg-item-desc {
  margin: 14px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.6;
}

.mg-mat-backdrop {
  padding: 24px;
  border-radius: 20px;
  background: color-mix(in srgb, var(--fg) 3.5%, transparent);
  max-width: 560px;
}

.mg-mat-backdrop.has-pattern {
  background:
    radial-gradient(circle at 22% 30%, rgb(var(--glow) / 0.28), transparent 48%),
    radial-gradient(circle at 80% 75%, color-mix(in srgb, var(--fg) 14%, transparent), transparent 50%),
    color-mix(in srgb, var(--fg) 4%, transparent);
}

.mg-mat-sample {
  padding: 22px 24px;
  display: grid;
  gap: 6px;
}

.mg-mat-tag {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.mg-mat-sample strong {
  font-size: 15px;
  color: var(--fg);
}

.mg-mat-sample p {
  margin: 2px 0 0;
  color: var(--muted);
  font-size: 13.5px;
  line-height: 1.6;
}

.mg-glow-pad {
  padding: 4px;
  overflow: visible;
}

.mg-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  overflow: visible;
}

.mg-search-examples { display: grid; gap: 18px; }
.mg-search-stage {
  display: grid;
  overflow: clip;
  align-items: center;
  min-block-size: 92px;
  padding: 16px clamp(12px, 3vw, 22px);
  min-inline-size: 0;
}

/* The caret-light canvas extends 44px past the well. */
.mg-search-stage:not(.mg-search-stage--lumen) { grid-template-rows: minmax(var(--uds-field-height, 40px), auto); }
.mg-search-stage--lumen { padding: 44px; grid-template-rows: minmax(78px, auto); }
@media (max-width: 480px) {
  .mg-search-stage--lumen { padding: 36px 14px; }
}

.mg-cover-demo {
  height: 150px;
  position: relative;
  display: grid;
  place-items: center;
  font: 600 13px/1.4 var(--sans);
  color: var(--muted);
}

.mg-sidebar-demo {
  max-width: 280px;
}

@media (max-width: 1060px) {
  .mg-kit-header-inner {
    flex-wrap: wrap;
    padding-block: 10px;
  }
  .mg-section-segmented {
    order: 3;
    width: 100%;
  }
}

@media (max-width: 960px) {
  .mg-kit-header { padding: 0 20px; }
  .mg-kit-container { padding: 24px 20px 56px; }
}

@media (max-width: 720px) {
  .mg-section-segmented {
    flex-wrap: wrap;
    max-width: 100%;
  }
}
</style>
