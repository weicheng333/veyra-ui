<template>
  <div class="page-wrap theme-components-page">
    <div class="breadcrumb">
      <RouterLink to="/themes">{{ t('detail.breadcrumbThemes') }}</RouterLink>
      <span>/</span>
      <RouterLink :to="themePath">{{ t('detail.breadcrumbName') }}</RouterLink>
      <span>/</span>
      {{ t('detail.componentsBreadcrumb') }}
    </div>

    <div class="docs-hero components-hero">
      <div class="eyebrow"><span class="eyebrow-line"></span> {{ t('detail.componentsEyebrow') }}</div>
      <h1>{{ t('detail.componentsTitleA') }} <em>{{ t('detail.componentsTitleB') }}</em></h1>
      <p class="lead">{{ t('detail.galleryBody') }}</p>
      <div class="detail-actions">
        <RouterLink class="primary-link" :to="themePath">{{ t('detail.backToTheme') }} <span>↖</span></RouterLink>
        <a class="secondary-link" href="#components">{{ t('detail.liveSamples') }} ↓</a>
      </div>
    </div>

    <div id="components" class="detail-body components-body">
      <ThemeDetailSidebar :items="visibleSamples" :active-id="activeId" @navigate="scrollToComponent" />
      <div class="detail-content">
        <div class="gallery-controls">
          <div class="fg-segmented" role="tablist" :aria-label="t('samples.usageMode')">
            <button type="button" role="tab" class="fg-segmented-item" :aria-selected="mode === 'native'" @click="setMode('native')">{{ t('code.native') }}</button>
            <button type="button" role="tab" class="fg-segmented-item" :aria-selected="mode === 'element-plus'" @click="setMode('element-plus')">{{ t('code.elementPlus') }}</button>
            <button type="button" role="tab" class="fg-segmented-item" :aria-selected="mode === 'arco-vue'" @click="setMode('arco-vue')">{{ t('code.arcoVue') }}</button>
          </div>
          <div class="fg-segmented palette-toggle" role="tablist" :aria-label="t('palette.label')">
            <button type="button" role="tab" class="fg-segmented-item" :aria-selected="palette === 'smoked'" @click="setPalette('smoked')">{{ t('palette.smoked') }}</button>
            <button type="button" role="tab" class="fg-segmented-item" :aria-selected="palette === 'rose'" @click="setPalette('rose')">{{ t('palette.rose') }}</button>
            <button type="button" role="tab" class="fg-segmented-item" :aria-selected="palette === 'polar-lavender'" @click="setPalette('polar-lavender')">{{ t('palette.polarLavender') }}</button>
          </div>
          <RouterLink class="secondary-link gallery-scene-link" to="/themes/flat-glass/scenes">{{ t('scene.entry') }} ↗</RouterLink>
        </div>
        <div class="sample-grid">
          <h2 class="sample-group-title" v-if="categoryHas('surfaces')">{{ t('samples.category.surfaces') }}</h2>

          <article v-if="isVisible('surface')" id="component-surface" class="sample-panel sample-wide component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('surface') }}</span><h3>{{ t('detail.sampleSurfaceTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage"><SurfaceShowcase /></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.surface') }) }}<code>{{ classFor('surface') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.surface') }) }}</p><InlineCodeText :text="t('samples.usage.surface')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('surface')" /><p class="sample-note">{{ t('detail.sampleSurfaceNote') }}</p></article>

          <h2 class="sample-group-title" v-if="categoryHas('elements')">{{ t('samples.category.elements') }}</h2>

          <article v-if="isVisible('elements')" id="component-elements" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('elements') }}</span><h3>{{ t('detail.sampleElementsTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage"><ElementsShowcase /></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.elements') }) }}<code>{{ classFor('elements') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.elements') }) }}</p><InlineCodeText :text="t('samples.usage.elements')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('elements')" /><p class="sample-note">{{ t('detail.sampleElementsNote') }}</p></article>

          <h2 class="sample-group-title" v-if="categoryHas('components')">{{ t('samples.category.components') }}</h2>

          <article v-if="isVisible('card')"  id="component-card" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('card') }}</span><h3>{{ t('detail.sampleCardTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage"><div class="fg-card empty-material-card" aria-hidden="true"></div></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.card') }) }}<code>{{ classFor('card') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.card') }) }}</p><InlineCodeText :text="t('samples.usage.card')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('card')" /><p class="sample-note">{{ t('detail.sampleCardNote') }}</p></article>

          <article v-if="isVisible('button')" id="component-button" class="sample-panel sample-wide component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('button') }}</span><h3>{{ t('detail.sampleButtonTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage button-stage"><ButtonShowcase /></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.button') }) }}<code>{{ classFor('button') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.button') }) }}</p><InlineCodeText :text="t('samples.usage.button')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('button')" /><p class="sample-note">{{ t('detail.sampleButtonNote') }}</p></article>


          <article v-if="isVisible('skeleton')" id="component-skeleton" class="sample-panel sample-wide component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('skeleton') }}</span><h3>{{ t('detail.sampleSkeletonTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage" style="flex-direction:column;align-items:flex-start;gap:14px"><div class="fg-card" style="width:100%;max-width:360px;display:flex;flex-direction:column;gap:9px" aria-hidden="true"><span class="fg-skeleton-line" style="width:42%"></span><span class="fg-skeleton-line"></span><span class="fg-skeleton-line" style="width:70%"></span></div><div class="fg-card" style="width:100%;max-width:360px;display:flex;align-items:center;gap:10px" aria-hidden="true"><span class="fg-skeleton-dot"></span><span class="fg-skeleton-line" style="width:72%"></span></div></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.skeleton') }) }}<code>{{ classFor('skeleton') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.skeleton') }) }}</p><InlineCodeText :text="t('samples.usage.skeleton')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('skeleton')" /><p class="sample-note">{{ t('detail.sampleSkeletonNote') }}</p></article>


          <article v-if="isVisible('input')" id="component-input" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('input') }}</span><h3>{{ t('detail.sampleInputTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage form-stage"><label class="demo-label">{{ t('detail.workspaceName') }}</label><el-input v-model="workspaceName" :placeholder="t('detail.enterName')" /><label class="demo-label">{{ t('detail.description') }}</label><el-input v-model="description" type="textarea" :rows="2" :placeholder="t('detail.shortDescription')" /></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.input') }) }}<code>{{ classFor('input') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.input') }) }}</p><InlineCodeText :text="t('samples.usage.input')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('input')" /><p class="sample-note">{{ t('detail.sampleInputNote') }}</p></article>

          <article v-if="isVisible('select')" id="component-select" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('select') }}</span><h3>{{ t('detail.sampleSelectTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage form-stage"><label class="demo-label">{{ t('detail.chooseDevice') }}</label><el-select v-model="selectedDevice" class="full-width" popper-class="fg-ep-popper" :placeholder="t('detail.selectDevice')"><el-option :label="t('detail.optLivingRoom')" value="living"/><el-option :label="t('detail.optBedroom')" value="bedroom"/><el-option :label="t('detail.optStudio')" value="studio"/></el-select><div class="switch-line"><span>{{ t('detail.enableNotifications') }}</span><el-switch v-model="notifications" /></div></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.select') }) }}<code>{{ classFor('select') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.select') }) }}</p><InlineCodeText :text="t('samples.usage.select')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('select')" /><p class="sample-note">{{ t('detail.sampleSelectNote') }}</p></article>

          <article v-if="isVisible('table')" id="component-table" class="sample-panel sample-wide component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('table') }}</span><h3>{{ t('detail.sampleTableTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="table-stage"><el-table :data="tableData" size="small" style="width:100%"><el-table-column prop="name" :label="t('detail.colDevice')"/><el-table-column prop="type" :label="t('detail.colType')"/><el-table-column prop="status" :label="t('detail.colStatus')"><template #default="scope"><span class="table-status"><i></i>{{ scope.row.status }}</span></template></el-table-column></el-table></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.table') }) }}<code>{{ classFor('table') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.table') }) }}</p><InlineCodeText :text="t('samples.usage.table')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('table')" /><p class="sample-note">{{ t('detail.sampleTableNote') }}</p></article>

          <article v-if="isVisible('drawer')" id="component-drawer" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('drawer') }}</span><h3>{{ t('detail.sampleDrawerTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage stage-center"><el-button type="primary" @click="drawerVisible = true">{{ t('detail.openInspector') }}</el-button></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.drawer') }) }}<code>{{ classFor('drawer') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.drawer') }) }}</p><InlineCodeText :text="t('samples.usage.drawer')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('drawer')" /><p class="sample-note">{{ t('detail.sampleDrawerNote') }}</p></article>

          <h2 class="sample-group-title" v-if="categoryHas('effects')">{{ t('samples.category.effects') }}</h2>

          <article v-if="isVisible('scan')" id="component-scan" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('scan') }}</span><h3>{{ t('detail.sampleScanTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage"><ScanShowcase /></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.scan') }) }}<code>{{ classFor('scan') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.scan') }) }}</p><InlineCodeText :text="t('samples.usage.scan')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('scan')" /><p class="sample-note">{{ t('detail.sampleScanNote') }}</p></article>

          <article v-if="isVisible('laser')" id="component-laser" class="sample-panel component-anchor"><div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('laser') }}</span><h3>{{ t('detail.sampleLaserTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div><div class="sample-stage"><LaserCardShowcase /></div><p class="sample-class">{{ t('samples.classPrefix', { name: t('samples.name.laser') }) }}<code>{{ classFor('laser') }}</code>{{ t('samples.classSuffix', { name: t('samples.name.laser') }) }}</p><InlineCodeText :text="t('samples.usage.laser')" /><CodeBlock :title="snippetLabel" :code="codeWithPalette('laser')" /><p class="sample-note">{{ t('detail.sampleLaserNote') }}</p></article>

          <!-- Arco Design Vue compatibility mode: same four simple components,
               painted by the theme's Arco adapter. The showcase does not install
               Arco itself, so the previews reproduce its DOM shape. -->
          <template v-if="mode === 'arco-vue'">
            <article id="component-button" class="sample-panel sample-wide component-anchor">
              <div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('button') }}</span><h3>{{ t('detail.sampleButtonTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div>
              <div class="sample-stage arco-preview">
                <button type="button" class="arco-btn arco-btn-primary">Save</button>
                <button type="button" class="arco-btn arco-btn-secondary">Default</button>
                <button type="button" class="arco-btn arco-btn-outline">Outline</button>
                <button type="button" class="arco-btn arco-btn-dashed">Dashed</button>
                <button type="button" class="arco-btn arco-btn-text">Text</button>
                <button type="button" class="arco-btn arco-btn-primary arco-btn-disabled" disabled>Disabled</button>
              </div>
              <p class="sample-class">{{ t('samples.arcoClassLabel') }}<code>{{ classFor('button') }}</code></p>
              <InlineCodeText :text="usageTextFor('button')" />
              <CodeBlock :title="snippetLabel" :code="codeWithPalette('button')" />
              <p class="sample-note">{{ noteFor('button') }}</p>
            </article>

            <article id="component-skeleton" class="sample-panel sample-wide component-anchor">
              <div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('skeleton') }}</span><h3>{{ t('detail.sampleSkeletonTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div>
              <div class="sample-stage arco-preview arco-preview--column">
                <div class="fg-card arco-skeleton-card">
                  <div class="arco-skeleton arco-skeleton-animation">
                    <div class="arco-skeleton-shape"></div>
                    <ul class="arco-skeleton-line">
                      <li class="arco-skeleton-line-row"></li>
                      <li class="arco-skeleton-line-row" style="width:82%"></li>
                      <li class="arco-skeleton-line-row" style="width:64%"></li>
                    </ul>
                  </div>
                </div>
              </div>
              <p class="sample-class">{{ t('samples.arcoClassLabel') }}<code>{{ classFor('skeleton') }}</code></p>
              <InlineCodeText :text="usageTextFor('skeleton')" />
              <CodeBlock :title="snippetLabel" :code="codeWithPalette('skeleton')" />
              <p class="sample-note">{{ noteFor('skeleton') }}</p>
            </article>

            <article id="component-table" class="sample-panel sample-wide component-anchor">
              <div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('table') }}</span><h3>{{ t('detail.sampleTableTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div>
              <div class="sample-stage arco-preview arco-preview--column">
                <div class="arco-table arco-table-border">
                  <div class="arco-table-container">
                    <table class="arco-table-element">
                      <thead><tr class="arco-table-tr"><th class="arco-table-th">{{ t('detail.colDevice') }}</th><th class="arco-table-th">{{ t('detail.colType') }}</th><th class="arco-table-th">{{ t('detail.colStatus') }}</th></tr></thead>
                      <tbody><tr class="arco-table-tr" v-for="(row, index) in tableData" :key="index"><td class="arco-table-td">{{ row.name }}</td><td class="arco-table-td">{{ row.type }}</td><td class="arco-table-td">{{ row.status }}</td></tr></tbody>
                    </table>
                  </div>
                </div>
              </div>
              <p class="sample-class">{{ t('samples.arcoClassLabel') }}<code>{{ classFor('table') }}</code></p>
              <InlineCodeText :text="usageTextFor('table')" />
              <CodeBlock :title="snippetLabel" :code="codeWithPalette('table')" />
              <p class="sample-note">{{ noteFor('table') }}</p>
            </article>

            <article id="component-divider" class="sample-panel sample-wide component-anchor">
              <div class="sample-head"><div><span class="sample-id">{{ sampleIdFor('divider') }}</span><h3>{{ t('detail.sampleDividerTitle') }}</h3></div><span class="sample-type">{{ modeLabelLong }}</span></div>
              <div class="sample-stage arco-preview arco-preview--column">
                <div class="arco-divider arco-divider-horizontal"></div>
                <div class="arco-divider arco-divider-horizontal arco-divider-with-text"><span class="arco-divider-text arco-divider-text-center">Flat Glass</span></div>
              </div>
              <p class="sample-class">{{ t('samples.arcoClassLabel') }}<code>{{ classFor('divider') }}</code></p>
              <InlineCodeText :text="usageTextFor('divider')" />
              <CodeBlock :title="snippetLabel" :code="codeWithPalette('divider')" />
              <p class="sample-note">{{ noteFor('divider') }}</p>
            </article>
          </template>

        </div>
      </div>
    </div>


    <el-drawer v-model="drawerVisible" :title="t('detail.nodeInspector')" size="380px" direction="rtl">
      <div class="drawer-demo-content"><div class="drawer-node-icon">⌂</div><h3>{{ t('detail.homeHub') }}</h3><p>{{ t('detail.primaryDevice') }}</p><el-divider/><label class="demo-label">{{ t('detail.nodeName') }}</label><el-input v-model="nodeName"/><label class="demo-label">{{ t('detail.nodeType') }}</label><el-select v-model="nodeType" class="full-width" popper-class="fg-ep-popper"><el-option :label="t('detail.optContainer')" value="container"/><el-option :label="t('detail.optComponent')" value="component"/><el-option :label="t('detail.optAction')" value="action"/></el-select><div class="drawer-actions"><el-button @click="drawerVisible = false">{{ t('detail.cancel') }}</el-button><el-button type="primary" @click="drawerVisible = false">{{ t('detail.saveChanges') }}</el-button></div></div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ThemeDetailSidebar from '../components/ThemeDetailSidebar.vue'
import CodeBlock from '../components/CodeBlock.vue'
import InlineCodeText from '../components/InlineCodeText.vue'
import ButtonShowcase from '../components/ButtonShowcase.vue'
import ElementsShowcase from '../components/ElementsShowcase.vue'
import SurfaceShowcase from '../components/SurfaceShowcase.vue'
import ScanShowcase from '../components/ScanShowcase.vue'
import LaserCardShowcase from '../components/LaserCardShowcase.vue'
import { componentSamples, type SampleCategory } from '../data/componentSamples'
import {
  applyThemePalette,
  isThemePalette,
  PALETTE_STORAGE_KEY,
  useThemeCanvas,
  type ThemePalette,
} from '../composables/useThemeCanvas'

const { t, locale } = useI18n()

// Entering a theme route repaints the whole page shell (backdrop + code slabs)
// from the theme package; leaving restores the site's own chrome.
useThemeCanvas()

const themePath = '/themes/flat-glass'

const workspaceName = ref(t('detail.workspaceDefault'))
const description = ref(t('detail.descriptionDefault'))
const selectedDevice = ref('living')
const notifications = ref(true)
const drawerVisible = ref(false)
const nodeName = ref(t('detail.homeHub'))
const nodeType = ref('container')

const tableData = computed(() => [
  { name: t('detail.rowHomeHub'), type: t('detail.rowGateway'), status: t('detail.rowOnline') },
  { name: t('detail.rowDeskLamp'), type: t('detail.rowLight'), status: t('detail.rowOnline') },
  { name: t('detail.rowAirSensor'), type: t('detail.rowSensor'), status: t('detail.rowStandby') },
])

// The three peer color palettes of Flat Glass live in the theme-context
// composable together with the apply/reset rules: the palette is applied on
// <html> while this page is open and reset to the default on the way out.
const PALETTE_LABEL_KEYS: Record<ThemePalette, string> = {
  smoked: 'palette.smoked',
  rose: 'palette.rose',
  'polar-lavender': 'palette.polarLavender',
}

// Three usage modes: the native CSS material, Element Plus, and Arco Design Vue.
// All three render the SAME color palettes; only the component library changes.
type UsageMode = 'native' | 'element-plus' | 'arco-vue'
const USAGE_MODES: UsageMode[] = ['native', 'element-plus', 'arco-vue']
const MODE_KEYS: Record<UsageMode, string> = {
  native: 'code.native',
  'element-plus': 'code.elementPlus',
  'arco-vue': 'code.arcoVue',
}
const MODE_LONG_KEYS: Record<UsageMode, string> = {
  native: 'detail.nativeCss',
  'element-plus': 'detail.elementPlus',
  'arco-vue': 'detail.arcoVue',
}
const isUsageMode = (value: string | null): value is UsageMode =>
  value !== null && USAGE_MODES.includes(value as UsageMode)

// The gallery tab is local to THIS page. It is seeded only by an explicit
// `?mode=` query on the gallery route itself (deep links, e.g. the adapter
// guide), never by the quick-start tab of the theme detail page — the two
// selections are independent and must not follow each other across routes.
const mode = ref<UsageMode>('native')
try {
  const fromUrl = new URLSearchParams(window.location.search).get('mode')
  if (isUsageMode(fromUrl)) mode.value = fromUrl
} catch {
  /* ignore */
}
const modeLabel = computed(() => t(MODE_KEYS[mode.value]))
const modeLabelLong = computed(() => t(MODE_LONG_KEYS[mode.value]))

// Which usage modes each sample demonstrates in the gallery.
const sampleModes: Record<string, UsageMode[]> = {
  button: ['native'],
  surface: ['native'],
  elements: ['native'],
  scan: ['native'],
  laser: ['native'],
  card: ['native'],
  skeleton: ['native'],
  input: ['element-plus'],
  select: ['element-plus'],
  table: ['element-plus'],
  drawer: ['element-plus'],
}

// Arco mode renders its own article block (`<template v-if="mode === 'arco-vue'">`)
// but shares the sidebar sample list, so the two article sets stay mutually
// exclusive and the ids #component-button etc. never appear twice.
const ARCO_SAMPLE_IDS = ['button', 'skeleton', 'table', 'divider']

const isVisible = (id: string): boolean => (sampleModes[id] ?? []).includes(mode.value)
const visibleSamples = computed(() =>
  mode.value === 'arco-vue'
    ? componentSamples.filter((sample) => ARCO_SAMPLE_IDS.includes(sample.id))
    : componentSamples.filter((sample) => isVisible(sample.id)),
)
const categoryHas = (category: SampleCategory): boolean =>
  visibleSamples.value.some((sample) => sample.category === category)

function codeFor(id: string): string {
  const sample = componentSamples.find((item) => item.id === id)
  if (!sample) return ''
  if (mode.value === 'native') return sample.nativeCode ?? ''
  if (mode.value === 'arco-vue') return sample.arcoCode ?? ''
  return sample.epCode ?? ''
}

// Which class name each sample demonstrates. Arco mode shows the class the
// adapter targets rather than a class the author has to add by hand.
const sampleClass: Record<string, string> = {
  card: 'fg-card',
  button: 'fg-button',
  surface: 'fg-surface',
  elements: 'fg-text-muted',
  scan: 'fg-scan',
  laser: 'fg-laser',
  skeleton: 'fg-card',
  input: 'el-input',
  select: 'el-select',
  table: 'el-table',
  drawer: 'el-drawer',
}
const arcoClass: Record<string, string> = {
  button: '.arco-btn',
  skeleton: '.arco-skeleton-line-row',
  table: '.arco-table-th / .arco-table-td',
  divider: '.arco-divider-horizontal',
}
const classFor = (id: string): string =>
  (mode.value === 'arco-vue' ? arcoClass[id] : sampleClass[id]) ?? ''

// Sample numbers are document section numbers for the CURRENT usage mode:
// they follow the sidebar order and stay consecutive (01, 02, 03 …) instead
// of reusing hard-coded per-component ids that skip numbers in every mode.
function sampleIdFor(id: string): string {
  const index = visibleSamples.value.findIndex((sample) => sample.id === id)
  const ordinal = index >= 0 ? String(index + 1).padStart(2, '0') : '--'
  return `${ordinal} / ${t(`samples.name.${id}`)}`
}

// Every sample renders in the active palette, so the snippet names both the
// component class and the palette that produced the colors on screen.
const paletteAttr = computed(() => ` data-palette="${palette.value}"`)
const paletteName = computed(() => t(PALETTE_LABEL_KEYS[palette.value]))
const snippetLabel = computed(() => `${modeLabel.value} · ${paletteName.value}`)

// Each usage mode documents its own components: Arco samples explain what the
// adapter targets instead of describing native .fg-* classes.
const NOTE_KEYS: Record<string, string> = {
  surface: 'detail.sampleSurfaceNote',
  elements: 'detail.sampleElementsNote',
  card: 'detail.sampleCardNote',
  button: 'detail.sampleButtonNote',
  skeleton: 'detail.sampleSkeletonNote',
  input: 'detail.sampleInputNote',
  select: 'detail.sampleSelectNote',
  table: 'detail.sampleTableNote',
  divider: 'detail.sampleDividerNote',
  drawer: 'detail.sampleDrawerNote',
  scan: 'detail.sampleScanNote',
  laser: 'detail.sampleLaserNote',
}
function usageTextFor(id: string): string {
  if (mode.value === 'arco-vue') return t(`samples.usageArco.${id}`)
  const sample = componentSamples.find((item) => item.id === id)
  return t(sample?.usageKey ?? `samples.usage.${id}`)
}
function noteFor(id: string): string {
  if (mode.value === 'arco-vue') return t('samples.arcoNote')
  return t(NOTE_KEYS[id] ?? `detail.sample${id}Note`)
}

// Tags whose colors come from the palette. Neutral atoms (fg-dot, fg-text-muted,
// fg-device-icon, fg-skeleton-*, fg-scan, fg-laser…) use fixed semantic colors, so
// adding data-palette to them would be wrong — they inherit from their container.
const MATERIAL_CLASS = /\b(fg-glass|fg-card|fg-button|fg-panel|fg-list-item|fg-surface)\b/

function codeWithPalette(id: string): string {
  const code = codeFor(id)
  if (!code) return code
  const themed = code.replace(/<([a-z][a-z0-9]*)([^>]*\bclass="([^"]*)")/g, (m, tag, attrs, classes) =>
    MATERIAL_CLASS.test(classes) && !attrs.includes('data-palette')
      ? `<${tag}${attrs} data-palette="${palette.value}"`
      : m,
  )
  // Third-party components are themed through their adapter, so they need a
  // palette scope on a container rather than an attribute on the tag itself.
  const body =
    mode.value === 'native'
      ? themed
      : `<section data-palette="${palette.value}">\n${indent(themed)}\n</section>`
  return `<!-- ${t('samples.paletteHint', { palette: paletteName.value })} -->\n${body}`
}

const indent = (code: string): string =>
  code
    .split('\n')
    .map((line) => (line.trim() ? `  ${line}` : line))
    .join('\n')

function setMode(next: UsageMode): void {
  mode.value = next
  // Keep the active usage mode in the URL so docs can link straight to it.
  try {
    const url = new URL(window.location.href)
    if (next === 'native') url.searchParams.delete('mode')
    else url.searchParams.set('mode', next)
    window.history.replaceState(null, '', url)
  } catch {
    /* ignore */
  }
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

// The glass background is composed from the color variables on :root, so the
// palette must be applied on <html> (not a subtree) for the layers to re-resolve.
watch(palette, (value) => applyThemePalette(value), { immediate: true })

const activeId = ref(visibleSamples.value[0]?.id ?? componentSamples[0]?.id ?? '')

watch(mode, () => {
  const first = visibleSamples.value[0]
  if (first) activeId.value = first.id
})

function scrollToComponent(id: string): void {
  const el = document.getElementById(`component-${id}`)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let scrollTicking = false
function onScroll(): void {
  if (scrollTicking) return
  scrollTicking = true
  window.requestAnimationFrame(() => {
    scrollTicking = false
    const anchors = Array.from(document.querySelectorAll<HTMLElement>('.component-anchor'))
    if (anchors.length === 0) return

    const idOf = (el: HTMLElement): string => el.id.replace('component-', '')

    const docHeight = document.documentElement.scrollHeight
    if (window.scrollY + window.innerHeight >= docHeight - 4) {
      activeId.value = idOf(anchors[anchors.length - 1])
      return
    }

    const offset = 140
    let current = idOf(anchors[0])
    for (const anchor of anchors) {
      if (anchor.getBoundingClientRect().top <= offset) current = idOf(anchor)
    }
    activeId.value = current
  })
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  // The palette attribute and the stored selection are reset by
  // useThemeCanvas() when the theme context unmounts; do not duplicate it here.
})

watch(locale, () => {
  workspaceName.value = t('detail.workspaceDefault')
  description.value = t('detail.descriptionDefault')
  nodeName.value = t('detail.homeHub')
})
</script>
