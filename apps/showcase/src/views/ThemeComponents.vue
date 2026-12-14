<template>
  <VeyraConfigProvider>
    <div class="fg-global-kit theme-components-page">
    <header ref="toolbar" class="fg-kit-topbar">
      <div class="fg-kit-topbar-inner">
        <div class="fg-kit-brand">
          <RouterLink to="/themes" class="fg-button fg-control--compact fg-back-link">
            <VIcon :size="14" aria-hidden="true"><ArrowLeft /></VIcon>
            <span>{{ t('detail.breadcrumbThemes') }}</span>
          </RouterLink>
          <strong class="fg-kit-name">{{ kitCopy('极简深色玻璃', 'Dark Minimal Glass') }}</strong>
        </div>



        <div class="fg-kit-right">
          
          <div class="fg-segmented palette-toggle" role="group" :aria-label="t('palette.label')">
            <button v-for="option in THEME_PALETTES" :key="option" type="button" class="fg-segmented-item" :aria-pressed="palette === option" :class="{ 'is-active': palette === option }" @click="setPalette(option)">{{ t(PALETTE_LABEL_KEYS[option]) }}</button>
          </div>
          <VButton size="small" @click="setLocale(locale === 'zh-CN' ? 'en-US' : 'zh-CN')">{{ kitCopy('EN', '中') }}</VButton>
        </div>
      </div>
    </header>

    <main id="main-content" class="fg-kit-main" tabindex="-1">
      <div class="kit-content-toolbar">
        <nav ref="sectionNav" class="fg-segmented kit-sections-seg" :aria-label="kitCopy('UI Kit 分类导航', 'UI Kit taxonomy sections')">
          <RouterLink
            v-for="entry in sections"
            :key="entry.id"
            class="fg-segmented-item"
            :class="{ 'is-active': section === entry.id }"
            :to="{ name: 'theme-components', query: sectionQuery(entry.id), hash: '' }"
            :aria-current="section === entry.id ? 'page' : undefined"
          >
            <span>{{ kitCopy(entry.cn, entry.en) }}</span>
            <small class="kit-section-count">{{ entry.count }}</small>
          </RouterLink>
          <RouterLink
            class="fg-segmented-item"
            :class="{ 'is-active': section === 'quick-start' }"
            :to="{ name: 'theme-components', query: sectionQuery('quick-start'), hash: '' }"
            :aria-current="section === 'quick-start' ? 'page' : undefined"
          >
            <span>{{ kitCopy('快速开始', 'Quick Start') }}</span>
          </RouterLink>
        </nav>
        <VButton size="small" class="fg-ai-rules-btn" @click="openAiRules">
          <VIcon aria-hidden="true"><MagicStick /></VIcon>
          <span>{{ kitCopy('AI 接入', 'AI Setup') }}</span>
        </VButton>
      </div>


      <ThemeAiRulesDrawer
        v-if="aiRulesLoaded"
        v-model="aiRulesOpen"
        theme-id="flat-glass"
        theme-name-zh="极简深色玻璃"
        theme-name-en="Dark Minimal Glass"
        default-palette="smoked"
        :palettes="['smoked', 'rose', 'polar-lavender']"
      />
      <ThemeQuickStart v-if="section === 'quick-start'" theme-id="flat-glass" variant="flat-glass" />
      <ThemeDetailSidebar
        v-else
        v-model:search="search"
        v-model:subcategory="subcategory"
        variant="flat-glass"
        :groups="sidebarGroups"
        :section="section"
        :style="{ '--kit-sticky-top': toolbarHeight + 'px' }"
      >
        <div v-if="needsDemoStyles && demoStyles !== 'ready'" class="kit-demo-loading" :aria-busy="demoStyles === 'loading'">
          <span role="status">{{ demoStyles === 'error' ? kitCopy('示例加载失败', 'Could not load the demo') : kitCopy('正在加载…', 'Loading…') }}</span>
          <VButton v-if="demoStyles === 'error'" size="small" @click="reloadDemo">{{ kitCopy('重新加载', 'Reload') }}</VButton>
        </div>
        <div v-if="(!selectedAnchorId && section !== 'interaction-motion') || demoStyles === 'ready'" class="kit-content">
          <FlatGlassFoundations v-if="section === 'foundations'" :manifest="manifest" :palette="palette" :search="debouncedSearch" />
          <FlatGlassMaterials v-else-if="section === 'materials'" :manifest="manifest" :search="debouncedSearch" />
          <FlatGlassInteractionMotion v-else-if="section === 'interaction-motion'" :manifest="manifest" :palette="palette" :search="debouncedSearch" />
          <FlatGlassPageTemplates v-else-if="section === 'page-templates'" :manifest="manifest" :search="debouncedSearch" :palette="palette" />

          <div v-else id="components">
            <ThemeTaxonomySection
              :manifest="manifest"
            category="components"
            :search="debouncedSearch"
            :search-aliases="searchAliases"
            lead-zh="组件按 Element Plus 官方七组与 VEYRUI 自定义三组组织。"
            lead-en="Components are organized into seven Element Plus groups and three VEYRUI groups."
          >
            <template #asset-components.nav-tabs="{ asset }">
              <MaterialShowcaseContainer :id="asset.anchorId" :detail-asset="asset" :data-asset-id="asset.id">
                <ShowcaseExample class="showcase-example--inset" :title="kitCopy('页面导航', 'Page navigation')">
                  <NavTabsExample :english="locale !== 'zh-CN'" />
                  <template #source><DeferredSource variant="flat-glass" :load="navTabsSource" /></template>
                </ShowcaseExample>
              </MaterialShowcaseContainer>
            </template>

            <template #asset-components.system.theme-switcher="{ asset, relations }">
              <FlatGlassThemeComponents :asset="asset" :relations="relations" :palette="palette" @update:palette="setPalette" />
            </template>

            <template #asset-components.system.command-palette="{ asset }">
              <MaterialShowcaseContainer :id="asset.anchorId" :data-asset-id="asset.id" :detail-asset="asset">
                <ShowcaseExample :title="kitCopy('命令搜索面板', 'Command Palette')">
                  <div class="pilot-demo"><CommandPaletteExample :english="locale !== 'zh-CN'" @palette-change="setPalette" /></div>
                  <template #source><DeferredSource variant="flat-glass" :load="commandPaletteSource" /></template>
                </ShowcaseExample>
              </MaterialShowcaseContainer>
            </template>

            <template #asset-components.data-visualization.telemetry-gauge="{ asset, relations }">
              <FlatGlassThemeComponents :asset="asset" :relations="relations" :palette="palette" @update:palette="setPalette" />
            </template>

            <template #asset-components.business.credit-card="{ asset, relations }">
              <FlatGlassThemeComponents :asset="asset" :relations="relations" :palette="palette" @update:palette="setPalette" />
            </template>

            <template #asset="{ asset }">
              <template v-if="sampleForAsset(asset)">
                <GallerySample
                  v-if="slugFor(asset) === 'button' || slugFor(asset) === 'card'"
                  :id="slugFor(asset)"
                  :data-asset-id="asset.id"
                  :title="t(sampleForAsset(asset)!.nameKey)"
                  :usage="usageFor(sampleForAsset(asset)!)"
                  :code-title="snippetLabel"
                  :code="componentCode(slugFor(asset))"
                >
                  <DataDisplayPreview :id="slugFor(asset)" />
                </GallerySample>

                <GallerySample
                  v-else-if="slugFor(asset) === 'select'"
                  id="select"
                  :data-asset-id="asset.id"
                  :title="t(sampleForAsset(asset)!.nameKey)"
                  :usage="t('samples.usage.select')"
                  :note="t('detail.sampleSelectNote')"
                  :code-title="snippetLabel"
                  :code="componentCode('select')"
                >
                  <div class="sample-stage form-stage">
                    <label for="gallery-device" class="demo-label">{{ t('detail.chooseDevice') }}</label>
                    <v-select id="gallery-device" v-model="selectedDevice" class="full-width" :placeholder="t('detail.selectDevice')">
                      <v-option :label="t('detail.optLivingRoom')" value="living" />
                      <v-option :label="t('detail.optBedroom')" value="bedroom" />
                      <v-option :label="t('detail.optStudio')" value="studio" />
                    </v-select>
                    <div class="kit-field-states">
                      <VSelect size="small" :aria-label="kitCopy('小号选择', 'Small select')" :placeholder="kitCopy('小号', 'Small')"><VOption :label="t('detail.optLivingRoom')" value="living" /></VSelect>
                      <VSelect size="large" :aria-label="kitCopy('大号选择', 'Large select')" :placeholder="kitCopy('大号', 'Large')"><VOption :label="t('detail.optStudio')" value="studio" /></VSelect>
                      <VSelect disabled :aria-label="kitCopy('禁用选择', 'Disabled select')" :placeholder="kitCopy('禁用', 'Disabled')" />
                    </div>
                  </div>
                </GallerySample>

                <GallerySample
                  v-else-if="slugFor(asset) === 'drawer'"
                  id="drawer"
                  :data-asset-id="asset.id"
                  :title="t(sampleForAsset(asset)!.nameKey)"
                  :usage="t('samples.usage.drawer')"
                  :note="t('detail.sampleDrawerNote')"
                  :code-title="snippetLabel"
                  :code="componentCode('drawer')"
                >
                  <div class="sample-stage stage-center">
                    <v-button @click="openSampleDrawer">{{ t('detail.openInspector') }}</v-button>
                  </div>
                </GallerySample>

                <GallerySample
                  v-else
                  :id="slugFor(asset)"
                  :data-asset-id="asset.id"
                  :class="{ 'sample-wide': wideExamples.has(slugFor(asset)) }"
                  :title="t(sampleForAsset(asset)!.nameKey)"
                  :usage="usageFor(sampleForAsset(asset)!)"
                  :code-title="snippetLabel"
                  :code="componentCode(slugFor(asset))"
                >
                  <div class="sample-stage">
                    <ElementPlusCatalogPreview v-if="elementPlusCatalogIds.has(slugFor(asset))" :id="slugFor(asset)" />
                    <DataDisplayPreview v-else :id="slugFor(asset)" />
                  </div>
                </GallerySample>
              </template>
            </template>
            </ThemeTaxonomySection>
          </div>
        </div>
      </ThemeDetailSidebar>
    </main>

    <v-drawer v-if="drawerLoaded" v-model="drawerVisible" :title="t('detail.nodeInspector')" size="min(380px, 100vw)" direction="rtl">
      <div class="drawer-demo-content">
        <div class="drawer-node-icon" aria-hidden="true"><VIcon><House /></VIcon></div>
        <h3>{{ t('detail.homeHub') }}</h3>
        <p>{{ t('detail.primaryDevice') }}</p>
        <v-divider />
        <label for="gallery-node-name" class="demo-label">{{ t('detail.nodeName') }}</label>
        <v-input id="gallery-node-name" v-model="nodeName" />
        <label for="gallery-node-type" class="demo-label">{{ t('detail.nodeType') }}</label>
        <v-select id="gallery-node-type" v-model="nodeType" class="full-width">
          <v-option :label="t('detail.optContainer')" value="container" />
          <v-option :label="t('detail.optComponent')" value="component" />
          <v-option :label="t('detail.optAction')" value="action" />
        </v-select>
        <div class="drawer-actions">
          <v-button @click="drawerVisible = false">{{ t('detail.cancel') }}</v-button>
          <v-button type="primary" @click="drawerVisible = false">{{ t('detail.saveChanges') }}</v-button>
        </div>
      </div>
    </v-drawer>
    </div>
  </VeyraConfigProvider>
</template>

<script setup lang="ts">
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-input.css'
import 'element-plus/theme-chalk/el-icon.css'
import 'element-plus/theme-chalk/el-collapse.css'
import 'element-plus/theme-chalk/el-collapse-transition.css'
import '../styles/flat-glass-theme'
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { attachThemeGooIndicator } from '@veyra-ui/theme-flat-glass/capabilities'
import { VButton } from '@veyra-ui/theme-flat-glass/button'
import { VCatalogFilter } from '@veyra-ui/theme-flat-glass/catalog-filter'
import { VIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VInput } from '@veyra-ui/theme-flat-glass/input'
import { ArrowLeft, House, MagicStick } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import { setLocale } from '../i18n'
import { provideTaxonomySelection, provideThemeKitComponents } from '../composables/useTaxonomySelection'
import ThemeDetailSidebar from '../components/ThemeDetailSidebar.vue'
import ThemeTaxonomySection from '../components/ThemeTaxonomySection.vue'
import VeyraConfigProvider from '../components/VeyraConfigProvider.vue'
import { elementPlusCatalog, elementPlusCatalogIds } from '../data/elementPlusCatalog'
const NavTabsExample = defineAsyncComponent(() => import('../components/examples/flat-glass/NavTabsExample.vue'))
const DeferredSource = defineAsyncComponent(() => import('../components/DeferredSource.vue'))
const navTabsSource = () => import('../components/examples/flat-glass/NavTabsExample.vue?raw').then(module => module.default)
const commandPaletteSource = () => import('../components/examples/flat-glass/CommandPaletteExample.vue?raw').then(module => module.default)
const VDrawer = defineAsyncComponent(() => import('@veyra-ui/theme-flat-glass').then(module => module.VDrawer))
const VDivider = defineAsyncComponent(() => import('@veyra-ui/theme-flat-glass').then(module => module.VDivider))
const VSelect = defineAsyncComponent(() => import('@veyra-ui/theme-flat-glass').then(module => module.VSelect))
const VOption = defineAsyncComponent(() => import('@veyra-ui/theme-flat-glass').then(module => module.VOption))

const ShowcaseExample = defineAsyncComponent(() => import('../components/ShowcaseExample.vue'))
const MaterialShowcaseContainer = defineAsyncComponent(() => import('../components/MaterialShowcaseContainer.vue'))
const CodeBlock = defineAsyncComponent(() => import('../components/CodeBlock.vue'))

const ThemeQuickStart = defineAsyncComponent(() => import('../components/ThemeQuickStart.vue'))
const ThemeAiRulesDrawer = defineAsyncComponent(() => import('../components/ThemeAiRulesDrawer.vue'))
const aiRulesOpen = ref(false)
const aiRulesLoaded = ref(false)
function openAiRules() {
  aiRulesLoaded.value = true
  aiRulesOpen.value = true
}
const ElementPlusCatalogPreview = defineAsyncComponent(() => import('../components/ElementPlusCatalogPreview.vue'))
const DataDisplayPreview = defineAsyncComponent(() => import('../components/DataDisplayPreview.vue'))
const CommandPaletteExample = defineAsyncComponent(() => import('../components/examples/flat-glass/CommandPaletteExample.vue'))
const GallerySample = defineAsyncComponent(() => import('../components/GallerySample.vue'))
const FlatGlassFoundations = defineAsyncComponent(() => import('../components/FlatGlassFoundations.vue'))
const FlatGlassMaterials = defineAsyncComponent(() => import('../components/FlatGlassMaterials.vue'))
const FlatGlassInteractionMotion = defineAsyncComponent(() => import('../components/FlatGlassInteractionMotion.vue'))
const FlatGlassPageTemplates = defineAsyncComponent(() => import('../components/FlatGlassPageTemplates.vue'))
const FlatGlassThemeComponents = defineAsyncComponent(() => import('../components/FlatGlassThemeComponents.vue'))
import catalog from '../data/flatGlassShowcase.json'
import flatGlassManifest from '@veyra-ui/theme-flat-glass/manifest'
import flatGlassCapManifest from '@veyra-ui/theme-flat-glass/capabilities/manifest'
import type { buildSidebarGroupsForAdaptedCapabilities } from '../data/sharedCapabilities'
import {
  activeSectionsForManifest, withComponentCatalog,
  buildSidebarGroupsForCategory,
  resolveSectionForManifest,
  type ThemeManifest,
  type ThemeManifestAsset,
} from '../data/themeTaxonomy'
import { componentSamples, type ComponentSample } from '../data/componentSamples'
import {
  applyThemePalette,
  isThemePalette,
  PALETTE_STORAGE_KEY,
  THEME_PALETTES,
  useThemeCanvas,
  type ThemePalette,
} from '../composables/useThemeCanvas'

const { t, locale } = useI18n()
useThemeCanvas()

const route = useRoute()
const router = useRouter()
const search = ref('')
const debouncedSearch = ref('')
let searchTimer: number | undefined
watch(search, (value) => {
  window.clearTimeout(searchTimer)
  if (!value.trim()) {
    debouncedSearch.value = ''
    return
  }
  searchTimer = window.setTimeout(() => {
    debouncedSearch.value = value
  }, 120)
})
provideThemeKitComponents({
  Input: VInput,
  Icon: VIcon,
  CatalogFilter: VCatalogFilter,
})
const kitCopy = (cn: string, en: string) => (locale.value === 'zh-CN' ? cn : en)
const manifest = withComponentCatalog(flatGlassManifest as ThemeManifest)

const adaptedMotionCount = Object.keys(flatGlassCapManifest.allPresets).length
const sections = activeSectionsForManifest(manifest).map(entry => ({
  id: entry.id,
  cn: entry.zh,
  en: entry.en,
  count: entry.id === 'interaction-motion' ? adaptedMotionCount : entry.count,
}))

const section = computed(() =>
  route.query.section === 'quick-start'
    ? 'quick-start'
    : resolveSectionForManifest(
        manifest,
        route.query.section,
        route.hash,
        hash => Boolean(catalog.find(entry => '#component-' + entry.id === hash)?.foundation),
      ),
)

function sectionQuery(targetSection: string) {
  const next: Record<string, string> = {}
  for (const [k, v] of Object.entries(route.query)) {
    if (k === 'item' || k === 'capability' || v === undefined || v === null) continue
    next[k] = Array.isArray(v) ? (v[0] ?? '') : String(v)
  }
  next.section = targetSection
  return next
}

const selectedDevice = ref('living')
const drawerVisible = ref(false)
const drawerLoaded = ref(false)
function openSampleDrawer() {
  drawerLoaded.value = true
  drawerVisible.value = true
}
const nodeName = ref(t('detail.homeHub'))
const nodeType = ref('container')

const PALETTE_LABEL_KEYS: Record<ThemePalette, string> = {
  smoked: 'palette.smoked',
  rose: 'palette.rose',
  'polar-lavender': 'palette.polarLavender',
}

const wideExamples = new Set(['skeleton', 'calendar', 'transfer', 'date-picker-panel', 'virtualized-table'])
const catalogSamples: ComponentSample[] = elementPlusCatalog.map(({ id, code }) => ({
  id, category: 'basic', nameKey: `samples.name.${id}`, usageKey: 'samples.catalogUsage', epCode: code,
}))
const samplesById = new Map([...componentSamples, ...catalogSamples].map(sample => [sample.id, sample]))

const searchAliases: Record<string, string[]> = {
  layout: ['grid', 'row', 'col', '栅格布局'],
  'layout-container': ['布局容器'],
  space: ['间距'],
  divider: ['分割线'],
  input: ['textfield', '文本框'],
  select: ['combobox', '下拉框'],
  'auto-complete': ['autocomplete', '自动补全'],
  'theme-switcher': ['palette', '配色切换', '主题切换器'],
  'credit-card': ['visa', 'payment', '信用卡', '支付卡'],
}

function slugFor(asset: ThemeManifestAsset): string {
  return asset.anchorId.replace(/^component-/, '')
}

function sampleForAsset(asset: ThemeManifestAsset): ComponentSample | undefined {
  return samplesById.get(slugFor(asset))
}

function usageFor(sample: ComponentSample): string {
  return elementPlusCatalogIds.has(sample.id) ? '' : t(sample.usageKey)
}

const paletteName = computed(() => t(PALETTE_LABEL_KEYS[palette.value]))
const snippetLabel = computed(() => `${t('code.elementPlus')} · ${paletteName.value}`)

function componentCode(id: string): string {
  return samplesById.get(id)?.epCode ?? ''
}

const palette = ref<ThemePalette>('smoked')
try {
  const fromUrl = new URLSearchParams(window.location.search).get('palette')
  const stored = localStorage.getItem(PALETTE_STORAGE_KEY)
  if (isThemePalette(fromUrl)) palette.value = fromUrl
  else if (isThemePalette(stored)) palette.value = stored
} catch {
  /* ignore */
}
function setPalette(next: ThemePalette): void {
  palette.value = next
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
}

watch(palette, (value) => applyThemePalette(value), { immediate: true })

const toolbar = ref<HTMLElement>()
const sectionNav = ref<HTMLElement>()
let detachSectionIndicator: ReturnType<typeof attachThemeGooIndicator> | undefined
const toolbarHeight = ref(64)
const subcategory = ref('all')
const selectedAnchorId = computed(() => {
  if (section.value === 'quick-start' || section.value === 'interaction-motion') return ''
  const raw = Array.isArray(route.query.item) ? route.query.item[0] : route.query.item
  if (typeof raw === 'string' && raw.trim()) return raw.trim()
  if (route.hash && route.hash.startsWith('#')) return route.hash.slice(1)
  return ''
})
function selectAsset(anchorId: string) {
  const nextQuery = sectionQuery(section.value)
  if (anchorId) nextQuery.item = anchorId
  router.replace({ name: 'theme-components', query: nextQuery, hash: '' })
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

const motionSidebarBuilder = shallowRef<typeof buildSidebarGroupsForAdaptedCapabilities>()
watch(section, async value => {
  if (value !== 'interaction-motion' || motionSidebarBuilder.value) return
  const module = await import('../data/sharedCapabilities').catch(() => undefined)
  motionSidebarBuilder.value = module?.buildSidebarGroupsForAdaptedCapabilities
}, { immediate: true })

const needsDemoStyles = computed(() => !!selectedAnchorId.value || section.value === 'interaction-motion')
const demoStyles = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
watch(needsDemoStyles, async needed => {
  if (!needed || demoStyles.value === 'ready' || demoStyles.value === 'loading') return
  demoStyles.value = 'loading'
  try {
    await Promise.all([import('../styles/element-plus'), import('../styles/flat-glass-demo-polish.css')])
    demoStyles.value = 'ready'
  } catch {
    demoStyles.value = 'error'
  }
}, { immediate: true })

function reloadDemo() {
  window.location.reload()
}

const sidebarGroups = computed(() =>
  section.value === 'quick-start'
    ? []
    : section.value === 'interaction-motion'
      ? motionSidebarBuilder.value?.(flatGlassCapManifest.allPresets, locale.value) ?? []
      : buildSidebarGroupsForCategory(manifest, section.value, locale.value),
)

let resize: ResizeObserver | undefined
let mobileNavMql: MediaQueryList | undefined
const syncMobileSectionIndicator = () => {
  if (mobileNavMql?.matches) {
    detachSectionIndicator?.()
    detachSectionIndicator = undefined
  } else if (!detachSectionIndicator && sectionNav.value) {
    detachSectionIndicator = attachThemeGooIndicator(sectionNav.value, { padX: 0 })
  }
}
onMounted(() => {
  resize = new ResizeObserver(() => {
    toolbarHeight.value = toolbar.value?.offsetHeight ?? 64
  })
  if (toolbar.value) resize.observe(toolbar.value)
  mobileNavMql = window.matchMedia('(max-width: 820px)')
  mobileNavMql.addEventListener('change', syncMobileSectionIndicator)
  syncMobileSectionIndicator()
})
onBeforeUnmount(() => {
  window.clearTimeout(searchTimer)
  resize?.disconnect()
  mobileNavMql?.removeEventListener('change', syncMobileSectionIndicator)
  detachSectionIndicator?.()
})
watch(section, () => {
  window.clearTimeout(searchTimer)
  search.value = ''
  debouncedSearch.value = ''
  subcategory.value = 'all'
})

watch(locale, () => {
  nodeName.value = t('detail.homeHub')
})
</script>

<style scoped>
.kit-demo-loading { min-block-size: 96px; display: flex; align-items: center; gap: 12px; }
.kit-content-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-block-end: 24px; }
.kit-content-toolbar > nav { order: 0; min-inline-size: 0; max-inline-size: 100%; overflow-x: auto; scrollbar-width: none; }
.kit-content-toolbar > :last-child { order: 1; margin-inline-start: auto; flex-shrink: 0; }
@media (max-width: 640px) { .kit-content-toolbar > nav { flex-basis: 100%; } }

.pilot-examples { display: grid; gap: 16px; min-width: 0; }
.pilot-demo--table { max-inline-size: 648px; box-sizing: border-box; }
.pilot-demo { padding: 12px clamp(12px, 2vw, 22px) 16px; min-width: 0; }

.fg-global-kit {
  min-height: 100vh;
  width: 100%;
  background: var(--fg-canvas, #171719);
  color: var(--fg-text-primary, #e7e7e9);
  --shell-topbar-h: 0px;
}
.fg-kit-topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  padding: 0 36px;
  background: var(--fg-canvas, #171719);
  border-bottom: 1px solid var(--fg-divider);
}
.fg-kit-topbar-inner {
  max-width: 1440px;
  margin: 0 auto;
  min-height: 68px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-block: 8px;
}
.fg-kit-brand,
.fg-kit-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.fg-back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.fg-kit-right .palette-toggle {
  margin: 0;
  display: inline-flex;
  align-items: center;
  align-self: center;
}
.fg-kit-right .palette-toggle .fg-segmented-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
.fg-kit-name {
  font-size: 15px;
  color: var(--fg-text-primary);
}
.kit-sections-seg:deep(a.is-active) {
  color: var(--fg-text-primary);
  background: transparent;
}
.kit-sections-seg a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.fg-kit-main {
  max-width: 1440px;
  margin: 0 auto;
  padding: 28px 36px 64px;
}
.kit-hero {
  margin: 8px 0 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--fg-divider);
}
.kit-hero h1 {
  margin: 0;
  font-size: clamp(26px, 3.2vw, 38px);
  line-height: 1.15;
}
.kit-hero .fg-lead { margin: 8px 0 0; }
.kit-sections-seg {
  max-width: 100%;
  overflow-x: auto;
}
.kit-sections-seg a { flex: none; }
.kit-toolbar { position: sticky; top: var(--shell-topbar-h); z-index: 25; background: var(--fg-canvas); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--fg-space-4); border-block: 1px solid var(--fg-divider); margin-bottom: var(--fg-space-4); padding: var(--fg-space-2) 0; }
.kit-sections { display: flex; flex-wrap: wrap; align-items: center; gap: var(--fg-space-3); }
.kit-sections a { display: inline-flex; align-items: center; gap: 6px; padding: var(--fg-space-2); color: var(--fg-text-secondary); border-block-end: 2px solid transparent; }
.kit-sections a[aria-current] { color: var(--fg-text-primary); border-color: var(--fg-accent-primary); }
.kit-section-count { font-size: 11px; color: var(--fg-text-muted); }
.kit-toolbar .palette-toggle { margin: 0; max-width: 100%; flex-wrap: wrap; }
.kit-field-states { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr)); gap: var(--fg-space-3); align-items: center; }
.kit-field-states :deep(.el-input--small .el-input__wrapper),
.kit-field-states :deep(.el-select__wrapper.is-small) { min-height: var(--uds-field-height-compact); }
.kit-field-states :deep(.el-input--large .el-input__wrapper),
.kit-field-states :deep(.el-select__wrapper.is-large) { min-height: var(--uds-field-height-comfortable); }
.kit-content { min-width: 0; }
.kit-content :deep(.component-anchor), .kit-content :deep(.fnd-section) { scroll-margin-top: calc(var(--kit-sticky-top) + 12px); }
@media (min-width: 961px) {
  .fg-global-kit {
    display: flex;
    flex-direction: column;
    height: 100dvh;
    overflow: hidden;
  }
  .fg-kit-topbar {
    flex: none;
  }
  .fg-kit-main {
    flex: 1;
    min-height: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 18px 36px 0;
  }
  .kit-content-toolbar {
    flex: none;
    margin-block-end: 14px;
  }
  .fg-kit-main > :deep(:not(.kit-content-toolbar):not(.theme-catalog-layout)) {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding-bottom: 48px;
  }
  .kit-content {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .kit-content > :deep(*) {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .kit-content > :deep(:not(:has(> .taxonomy-section)):not(.taxonomy-section)) {
    overflow-y: auto;
    padding-bottom: 48px;
  }
}
@media (max-width: 960px) {
}
@media (max-width: 560px) { .theme-components-page { --shell-topbar-h: 64px; } }
.kit-mobile-language { display: none; }
@media (max-width: 820px) {
  .fg-kit-topbar {
    padding: 0 16px;
  }
  .fg-kit-main {
    padding: 20px 16px 48px;
  }
  .kit-sections-seg {
    order: 3;
    width: 100%;
    flex-wrap: wrap;
    overflow: visible;
    justify-content: flex-start;
    gap: 4px;
    border-radius: var(--fg-radius-md);
  }
  .kit-sections-seg:deep(a.is-active) {
    background: var(--fg-fill);
    box-shadow: inset 0 0 0 1px var(--fg-stroke);
  }
  .kit-mobile-language { display: inline-flex; min-height: 40px; }
}
@media (max-width: 680px) {
  .kit-sections { gap: 0 var(--fg-space-2); }
}
</style>
