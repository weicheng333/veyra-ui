<template>
  <div class="page-wrap theme-components-page">
    <div class="breadcrumb">
      <RouterLink to="/themes">{{ t('detail.breadcrumbThemes') }}</RouterLink>
      <span>/</span>
      {{ t('detail.breadcrumbName') }}
      <span>/</span>
      {{ t('detail.componentsBreadcrumb') }}
    </div>

    <header class="kit-hero">
      <div>
        <h1 class="fg-page-title">{{ t('catalog.themeTitle') }} <em>UI Kit</em></h1>
        <p class="fg-lead">{{ kitCopy('极简主义 · 玻璃拟态 · 柔和深度 · 三套配色', 'Dark Minimalism · Glassmorphism · Soft Depth · Three palettes') }}</p>
        <button type="button" class="fg-button fg-button--flat fg-control--compact" :aria-pressed="showQuickStart" @click="showQuickStart = !showQuickStart">{{ t('quick.title') }}</button>
      </div>
      <div class="kit-hero-swatch fg-card" aria-hidden="true">
        <span class="kit-hero-palette">{{ paletteName }}</span>
        <span class="kit-hero-material">V5 Glass</span>
      </div>
    </header>

    <div ref="toolbar" class="kit-toolbar">
      <nav class="kit-sections" :aria-label="kitCopy('UI Kit 目录', 'UI Kit sections')">
        <RouterLink
          v-for="entry in sections" :key="entry.id"
          :to="{ name: 'theme-components', query: { ...route.query, section: entry.id }, hash: '' }"
          :aria-current="section === entry.id && !showQuickStart ? 'page' : undefined"
          @click="showQuickStart = false"
        >{{ kitCopy(entry.cn, entry.en) }}</RouterLink>
      </nav>
      <div class="fg-segmented palette-toggle" role="group" :aria-label="t('palette.label')">
        <button v-for="option in THEME_PALETTES" :key="option" type="button" class="fg-segmented-item" :aria-pressed="palette === option" :class="{ 'is-active': palette === option }" @click="setPalette(option)">{{ t(PALETTE_LABEL_KEYS[option]) }}</button>
      </div>
      <button type="button" class="kit-mobile-language fg-button fg-button--flat" :aria-label="kitCopy('切换为英语', 'Switch to Chinese')" @click="setLocale(locale === 'zh-CN' ? 'en-US' : 'zh-CN')">{{ kitCopy('EN', '中文') }}</button>
    </div>

    <ThemeQuickStart v-if="showQuickStart" />
    <div v-else class="kit-layout" :class="{ 'kit-sidebar-collapsed': collapsed }" :style="{ '--kit-toolbar-height': toolbarHeight + 'px' }">
      <ThemeDetailSidebar v-model:collapsed="collapsed" v-model:search="search" :section="section" :groups="sidebarGroups" :active-id="activeId" @navigate="scrollToMaterial" />
      <div ref="content" class="kit-content">
        <FlatGlassFoundations v-if="section === 'foundations'" :palette="palette" />
        <FlatGlassMaterials v-else-if="section === 'materials'" />
        <FlatGlassInteractionMotion v-else-if="section === 'interaction-motion'" :palette="palette" />
        <FlatGlassPatterns v-else-if="section === 'layouts-blocks'" />
        <div v-else id="components">
          <h2 class="kit-directory-heading">{{ kitCopy('组件', 'Components') }}</h2>
        <p v-if="!visibleSamples.length" class="fg-state-empty">{{ kitCopy('未找到匹配的组件。', 'No matching components.') }}</p>
        <div class="sample-grid">
          <template v-for="group in sampleGroups" :key="group.category">
            <h2 class="sample-group-title">{{ getSubcategoryLabel('components', group.category, locale) }}</h2>
            <template v-for="sample in group.samples" :key="sample.id">
              <GallerySample
                v-if="sample.id === 'button' || sample.id === 'card'"
                :id="sample.id"
                :title="t(sample.nameKey)"
                :usage="usageFor(sample)"
                :code-title="snippetLabel(sample)"
                :code="codeWithPalette(sample.id)"
                :native-code="sample.epCode ? codeWithPalette(sample.id, true) : undefined"
              >
                <template v-if="sample.id === 'button'" #comparison><DataDisplayPreview id="button" mode="element-plus" /></template>
                <template #default="{ appearanceClass }">
                  <ButtonAppearancePreview v-if="sample.id === 'button'" :appearance-class="appearanceClass" />
                  <DataDisplayPreview v-else id="card" mode="element-plus" :appearance-class="appearanceClass" />
                </template>
                <template v-if="sample.nativeCode" #native>
                  <ButtonShowcase v-if="sample.id === 'button'" />
                  <div v-else class="fg-card empty-material-card" aria-hidden="true"></div>
                </template>
              </GallerySample>
              <GallerySample
                v-else-if="sample.id === 'input'"
                id="input"
                :title="t('detail.sampleInputTitle')"
                :usage="t('samples.usage.input')"
                :note="t('detail.sampleInputNote')"
                :code-title="snippetLabel(sample)"
                :code="codeWithPalette('input')"
              >
                <div class="sample-stage form-stage">
                  <label for="gallery-workspace-name" class="demo-label">{{ t('detail.workspaceName') }}</label>
                  <el-input id="gallery-workspace-name" v-model="workspaceName" :placeholder="t('detail.enterName')" />
                  <label for="gallery-workspace-description" class="demo-label">{{ t('detail.description') }}</label>
                  <el-input
                    id="gallery-workspace-description"
                    v-model="description"
                    type="textarea"
                    :rows="2"
                    :placeholder="t('detail.shortDescription')"
                  />
                  <div class="kit-field-states">
                    <ElInput size="small" :aria-label="kitCopy('小号输入', 'Small input')" :placeholder="kitCopy('小号', 'Small')" />
                    <ElInput size="large" :aria-label="kitCopy('大号输入', 'Large input')" :placeholder="kitCopy('大号', 'Large')" />
                    <ElInput disabled :aria-label="kitCopy('禁用输入', 'Disabled input')" :placeholder="kitCopy('禁用', 'Disabled')" />
                  </div>
                  <ElForm label-position="top"><ElFormItem :label="t('detail.workspaceName')" :error="kitCopy('请输入有效名称', 'Enter a valid name')">
                    <ElInput model-value="??" />
                  </ElFormItem></ElForm>
                </div>
              </GallerySample>

              <GallerySample
                v-else-if="sample.id === 'select'"
                id="select"
                :title="t('detail.sampleSelectTitle')"
                :usage="t('samples.usage.select')"
                :note="t('detail.sampleSelectNote')"
                :code-title="snippetLabel(sample)"
                :code="codeWithPalette('select')"
              >
                <div class="sample-stage form-stage">
                  <label for="gallery-device" class="demo-label">{{ t('detail.chooseDevice') }}</label>
                  <el-select
                    id="gallery-device"
                    v-model="selectedDevice"
                    class="full-width"
                    popper-class="fg-ep-popper"
                    :placeholder="t('detail.selectDevice')"
                  >
                    <el-option :label="t('detail.optLivingRoom')" value="living" />
                    <el-option :label="t('detail.optBedroom')" value="bedroom" />
                    <el-option :label="t('detail.optStudio')" value="studio" />
                  </el-select>
                  <div class="kit-field-states">
                    <ElSelect size="small" :aria-label="kitCopy('小号选择', 'Small select')" :placeholder="kitCopy('小号', 'Small')" popper-class="fg-ep-popper"><ElOption :label="t('detail.optLivingRoom')" value="living" /></ElSelect>
                    <ElSelect size="large" :aria-label="kitCopy('大号选择', 'Large select')" :placeholder="kitCopy('大号', 'Large')" popper-class="fg-ep-popper"><ElOption :label="t('detail.optStudio')" value="studio" /></ElSelect>
                    <ElSelect disabled :aria-label="kitCopy('禁用选择', 'Disabled select')" :placeholder="kitCopy('禁用', 'Disabled')" />
                  </div>
                </div>
              </GallerySample>

              <GallerySample
                v-else-if="sample.id === 'table'"
                id="table"
                class="sample-wide"
                :title="t('detail.sampleTableTitle')"
                :usage="t('samples.usage.table')"
                :note="t('detail.sampleTableNote')"
                :code-title="snippetLabel(sample)"
                :code="codeWithPalette('table')"
              >
                <div class="table-stage">
                  <el-table :data="tableData" size="small" style="width: 100%">
                    <el-table-column prop="name" :label="t('detail.colDevice')" sortable />
                    <el-table-column prop="type" :label="t('detail.colType')" />
                    <el-table-column prop="status" :label="t('detail.colStatus')">
                      <template #default="{ row }">
                        <span class="table-status">{{ row.status }}</span>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </GallerySample>

              <GallerySample
                v-else-if="sample.id === 'drawer'"
                id="drawer"
                :title="t('detail.sampleDrawerTitle')"
                :usage="t('samples.usage.drawer')"
                :note="t('detail.sampleDrawerNote')"
                :code-title="snippetLabel(sample)"
                :code="codeWithPalette('drawer')"
              >
                <div class="sample-stage stage-center">
                  <el-button @click="drawerVisible = true">{{ t('detail.openInspector') }}</el-button>
                </div>
              </GallerySample>

              <GallerySample
                v-else
                :id="sample.id"
                :class="{ 'sample-wide': wideExamples.has(sample.id) }"
                :title="t(sample.nameKey)"
                :usage="usageFor(sample)"
                :code-title="snippetLabel(sample)"
                :code="codeWithPalette(sample.id)"
                :native-code="sample.epCode ? codeWithPalette(sample.id, true) : undefined"
              >
                <div class="sample-stage">
                  <ElementPlusCatalogPreview v-if="elementPlusCatalogIds.has(sample.id)" :id="sample.id" />
                  <DataDisplayPreview v-else :id="sample.id" mode="element-plus" />
                </div>
                <template v-if="sample.nativeCode" #native>
                  <DataDisplayPreview :id="sample.id" mode="native" />
                </template>
              </GallerySample>
            </template>
          </template>
        </div>
        <FlatGlassDerivedComponents v-if="!search.trim()" :palette="palette" @update:palette="setPalette" />
      </div>
    </div>

    </div>

    <el-drawer v-model="drawerVisible" :title="t('detail.nodeInspector')" size="min(380px, 100vw)" direction="rtl">
      <div class="drawer-demo-content">
        <div class="drawer-node-icon" aria-hidden="true"><ElIcon><House /></ElIcon></div>
        <h3>{{ t('detail.homeHub') }}</h3>
        <p>{{ t('detail.primaryDevice') }}</p>
        <el-divider />
        <label for="gallery-node-name" class="demo-label">{{ t('detail.nodeName') }}</label>
        <el-input id="gallery-node-name" v-model="nodeName" />
        <label for="gallery-node-type" class="demo-label">{{ t('detail.nodeType') }}</label>
        <el-select id="gallery-node-type" v-model="nodeType" class="full-width" popper-class="fg-ep-popper">
          <el-option :label="t('detail.optContainer')" value="container" />
          <el-option :label="t('detail.optComponent')" value="component" />
          <el-option :label="t('detail.optAction')" value="action" />
        </el-select>
        <div class="drawer-actions">
          <el-button @click="drawerVisible = false">{{ t('detail.cancel') }}</el-button>
          <el-button type="primary" @click="drawerVisible = false">{{ t('detail.saveChanges') }}</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { House } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import { setLocale } from '../i18n'
import ThemeQuickStart from '../components/ThemeQuickStart.vue'
import ThemeDetailSidebar from '../components/ThemeDetailSidebar.vue'
import ElementPlusCatalogPreview from '../components/ElementPlusCatalogPreview.vue'
import { elementPlusCatalog, elementPlusCatalogIds } from '../data/elementPlusCatalog'
import DataDisplayPreview from '../components/DataDisplayPreview.vue'
import GallerySample from '../components/GallerySample.vue'
import ButtonShowcase from '../components/ButtonShowcase.vue'
import FlatGlassFoundations from '../components/FlatGlassFoundations.vue'
import FlatGlassMaterials from '../components/FlatGlassMaterials.vue'
import FlatGlassInteractionMotion from '../components/FlatGlassInteractionMotion.vue'
import FlatGlassPatterns from '../components/FlatGlassPatterns.vue'
import FlatGlassDerivedComponents from '../components/FlatGlassDerivedComponents.vue'
import ButtonAppearancePreview from '../components/ButtonAppearancePreview.vue'
import catalog from '../data/flatGlassShowcase.json'
import flatGlassManifest from '../../../../packages/theme-flat-glass/theme-manifest.json'
import { activeSectionsForManifest, COMPONENT_SUBCATEGORIES, getSubcategoryLabel, resolveSectionForManifest, type ThemeManifest } from '../data/themeTaxonomy'
import { foundationModules } from '../data/flatGlassFoundations'
import { componentSamples, type SampleCategory, type ComponentSample } from '../data/componentSamples'
import {
  applyThemePalette,
  isThemePalette,
  PALETTE_STORAGE_KEY,
  THEME_PALETTES,
  useThemeCanvas,
  type ThemePalette,
} from '../composables/useThemeCanvas'

const { t, locale } = useI18n()

// Entering a theme route repaints the whole page shell (backdrop + code slabs)
// from the theme package; leaving restores the site's own chrome.
useThemeCanvas()

const route = useRoute()
const showQuickStart = ref(false)
const search = ref('')
const kitCopy = (cn: string, en: string) => locale.value === 'zh-CN' ? cn : en
const manifest = flatGlassManifest as ThemeManifest
const sections = activeSectionsForManifest(manifest).map(entry => ({
  id: entry.id,
  cn: entry.zh,
  en: entry.en,
}))
const section = computed(() =>
  resolveSectionForManifest(
    manifest,
    route.query.section,
    route.hash,
    hash => Boolean(catalog.find(entry => '#component-' + entry.id === hash)?.foundation),
  ),
)

const workspaceName = ref(t('detail.workspaceDefault'))
const description = ref(t('detail.descriptionDefault'))
const selectedDevice = ref('living')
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

const wideExamples = new Set(['skeleton', 'calendar', 'transfer', 'date-picker-panel', 'virtualized-table'])
const catalogSamples: ComponentSample[] = elementPlusCatalog.map(({ id, code }) => ({
  id, category: 'basic', nameKey: `samples.name.${id}`, usageKey: 'samples.catalogUsage', epCode: code,
}))
const samplesById = new Map([...componentSamples, ...catalogSamples].map(sample => [sample.id, sample]))
const allSamples = catalog.filter(entry => !entry.foundation).flatMap(({ id, category }) => {
  const sample = samplesById.get(id)
  return sample ? [{ ...sample, category: category as SampleCategory }] : []
})
const searchAliases: Record<string, string[]> = {
  layout: ['grid', 'row', 'col', '栅格布局'], 'layout-container': ['布局容器'],
  space: ['间距'], divider: ['分割线'], input: ['textfield', '文本框'], select: ['combobox', '下拉框'], 'auto-complete': ['autocomplete', '自动补全'],
}
const sampleGroups = computed(() => {
  const normalize = (value: string) => value.toLowerCase().replace(/[\s_-]+/g, '')
  const term = normalize(search.value.trim())
  const matching = allSamples.filter(sample => !term || [sample.id, t(sample.nameKey, {}, { locale: 'zh-CN' }), t(sample.nameKey, {}, { locale: 'en-US' }),
    catalog.find(entry => entry.id === sample.id)?.name, ...(searchAliases[sample.id] ?? [])].some(value => value && normalize(value).includes(term)))
  return COMPONENT_SUBCATEGORIES.map(sub => ({
    category: sub.id, samples: matching.filter(sample => sample.category === sub.id),
  })).filter(group => group.samples.length)
})
const visibleSamples = computed(() => sampleGroups.value.flatMap(group => group.samples))

function usageFor(sample: ComponentSample): string {
  return elementPlusCatalogIds.has(sample.id) ? '' : t(sample.usageKey)
}

// Every sample renders in the active palette, so the snippet names both the
// component class and the palette that produced the colors on screen.
const paletteName = computed(() => t(PALETTE_LABEL_KEYS[palette.value]))
const snippetLabel = (sample: ComponentSample): string =>
  `${t(sample.epCode ? 'code.elementPlus' : 'code.native')} · ${paletteName.value}`

// Tags whose colors come from the palette. Neutral atoms (fg-text-muted,
// fg-device-icon, fg-skeleton-*, fg-scan, fg-laser…) use fixed semantic colors, so
// adding data-palette to them would be wrong — they inherit from their container.
const MATERIAL_CLASS = /\bfg-(?:glass|card|button|panel|list-item|surface|collapse|descriptions|progress|timeline|stat|state-empty|divider|tag|badge)\b/

function codeWithPalette(id: string, native = false): string {
  const sample = allSamples.find(item => item.id === id)
  const useNative = native || !sample?.epCode
  const code = useNative ? sample?.nativeCode : sample?.epCode
  if (!code) return ''
  const scriptStart = code.indexOf('\n\n<script')
  const markup = scriptStart === -1 ? code : code.slice(0, scriptStart)
  const script = scriptStart === -1 ? '' : code.slice(scriptStart)
  const themed = markup.replace(/<([a-z][a-z0-9]*)([^>]*\bclass="([^"]*)")/g, (m, tag, attrs, classes) =>
    MATERIAL_CLASS.test(classes) && !attrs.includes('data-palette')
      ? `<${tag}${attrs} data-palette="${palette.value}"`
      : m,
  )
  // Third-party components are themed through their adapter, so they need a
  // palette scope on a container rather than an attribute on the tag itself.
  const body =
    useNative
      ? themed
      : `<section data-palette="${palette.value}">\n${indent(themed)}\n</section>`
  return `<!-- ${t('samples.paletteHint', { palette: paletteName.value })} -->\n${body}${script}`
}

const indent = (code: string): string =>
  code
    .split('\n')
    .map((line) => (line.trim() ? `  ${line}` : line))
    .join('\n')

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

const toolbar = ref<HTMLElement>()
const content = ref<HTMLElement>()
const toolbarHeight = ref(64)
const collapsed = ref(false)
try { collapsed.value = localStorage.getItem('pg.theme-detail.sidebar-collapsed') === '1' } catch {}
watch(collapsed, value => {
  try { localStorage.setItem('pg.theme-detail.sidebar-collapsed', value ? '1' : '0') } catch {}
})
const activeId = ref('')
const materialGroups = ref<{ id: string; label?: string; items: { id: string; label: string }[] }[]>([])
const sidebarGroups = computed(() => {
  if (section.value === 'components') return sampleGroups.value.map(group => ({
    id: group.category, label: getSubcategoryLabel('components', group.category, locale.value),
    items: group.samples.map(sample => ({ id: 'component-' + sample.id, label: t(sample.nameKey) })),
  }))
  if (section.value === 'foundations') return [{
    id: 'foundations', items: foundationModules.map(([id, zh, en]) => ({ id: 'foundation-' + id, label: kitCopy(zh, en) })),
  }]
  return materialGroups.value
})

function readMaterialHeadings() {
  const groups = new Map<string, (typeof materialGroups.value)[number]>()
  for (const article of content.value?.querySelectorAll<HTMLElement>('.component-anchor[id]') ?? []) {
    const label = article.querySelector('h3,h4')?.textContent?.trim()
    if (!label) continue
    const heading = article.previousElementSibling
    const groupLabel = (section.value === 'layouts-blocks' || section.value === 'interaction-motion')
      ? (heading?.matches('h3') ? heading.textContent?.trim() : [...groups.keys()].at(-1))
      : undefined
    const id = groupLabel ?? section.value
    if (!groups.has(id)) groups.set(id, { id, label: groupLabel, items: [] })
    groups.get(id)?.items.push({ id: article.id, label })
  }
  materialGroups.value = [...groups.values()]
}

function scrollToMaterial(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  target.scrollIntoView({ block: 'start', behavior: 'instant' })
  activeId.value = id
  const heading = target.querySelector<HTMLElement>('h3,h4')
  heading?.setAttribute('tabindex', '-1')
  heading?.focus({ preventScroll: true })
  history.replaceState(history.state, '', '#' + id)
}

let frame = 0
function onScroll() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const ids = sidebarGroups.value.flatMap(group => group.items.map(item => item.id))
    const mobileToggle = document.querySelector('.kit-mobile-toggle')
    const offset = Math.max(toolbar.value?.getBoundingClientRect().bottom ?? 140, mobileToggle?.getBoundingClientRect().bottom ?? 0) + 24
    const current = [...ids].reverse().find(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= offset)
    activeId.value = current ?? ids[0] ?? ''
  })
}

let resize: ResizeObserver
onMounted(() => {
  resize = new ResizeObserver(() => {
    toolbarHeight.value = toolbar.value?.offsetHeight ?? 64
    onScroll()
  })
  if (toolbar.value) resize.observe(toolbar.value)
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  resize?.disconnect()
  cancelAnimationFrame(frame)
})
watch([section, locale, showQuickStart, search], async () => {
  await nextTick()
  if (section.value === 'materials' || section.value === 'interaction-motion' || section.value === 'layouts-blocks') readMaterialHeadings()
  onScroll()
}, { immediate: true })

watch(locale, () => {
  workspaceName.value = t('detail.workspaceDefault')
  description.value = t('detail.descriptionDefault')
  nodeName.value = t('detail.homeHub')
})
</script>

<style scoped>
.sample-grid { gap: 0; }
.kit-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: var(--fg-space-6);
  align-items: stretch;
  margin: var(--fg-space-5) 0 var(--fg-space-6);
}
.kit-hero h1 { margin: 0; white-space: nowrap; }
.kit-hero .fg-button { margin-top: var(--fg-space-4); }
.kit-hero-swatch {
  min-height: 168px;
  display: flex;
  flex-direction: column;
  align-items: start;
  justify-content: end;
  padding: var(--fg-space-5);
  overflow: hidden;
}
.kit-hero-palette { color: var(--fg-text-secondary); }
.kit-hero-material { font-size: clamp(1.25rem, 3vw, 2.15rem); font-weight: 600; letter-spacing: -.03em; }
.kit-toolbar { position: sticky; top: var(--shell-topbar-h); z-index: 25; background: var(--fg-canvas); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--fg-space-4); border-block: 1px solid var(--fg-divider); margin-bottom: var(--fg-space-4); padding: var(--fg-space-2) 0; }
.kit-sections { display: flex; flex-wrap: wrap; align-items: center; gap: var(--fg-space-3); }
.kit-sections a { padding: var(--fg-space-2); color: var(--fg-text-secondary); border-block-end: 2px solid transparent; }
.kit-sections a[aria-current] { color: var(--fg-text-primary); border-color: var(--fg-accent-primary); }
.kit-toolbar .palette-toggle { margin: 0; max-width: 100%; flex-wrap: wrap; }
.kit-field-states { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr)); gap: var(--fg-space-3); align-items: center; }
.kit-field-states :deep(.el-input--small .el-input__wrapper),
.kit-field-states :deep(.el-select__wrapper.is-small) { min-height: var(--uds-field-height-compact); }
.kit-field-states :deep(.el-input--large .el-input__wrapper),
.kit-field-states :deep(.el-select__wrapper.is-large) { min-height: var(--uds-field-height-comfortable); }
.kit-layout { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: var(--fg-space-5); align-items: start; --kit-sticky-top: calc(var(--shell-topbar-h) + var(--kit-toolbar-height)); }
.kit-sidebar-collapsed { grid-template-columns: 40px minmax(0, 1fr); }
@media (min-width: 961px) { .kit-layout { transition: grid-template-columns .34s cubic-bezier(.34, 1.56, .64, 1); } }
@media (prefers-reduced-motion: reduce) { .kit-layout { transition: none; } }
.kit-content { min-width: 0; }
.kit-content :deep(.component-anchor), .kit-content :deep(.fnd-section) { scroll-margin-top: calc(var(--kit-sticky-top) + 12px); }
@media (max-width: 960px) {
  .kit-layout, .kit-sidebar-collapsed { grid-template-columns: minmax(0, 1fr); gap: var(--fg-space-2); }
  .kit-layout { --kit-mobile-offset: 52px; }
  .kit-content :deep(.component-anchor), .kit-content :deep(.fnd-section) { scroll-margin-top: calc(var(--kit-sticky-top) + var(--kit-mobile-offset) + 12px); }
}
@media (max-width: 560px) { .theme-components-page { --shell-topbar-h: 64px; } }
.kit-mobile-language { display: none; }
@media (max-width: 820px) {
  .kit-mobile-language { display: inline-flex; min-height: 40px; }
}
.kit-directory-heading { margin-top: 0; }
@media (max-width: 960px) {
  .kit-hero h1 { white-space: normal; }
}
@media (max-width: 680px) {
  .kit-hero { grid-template-columns: 1fr; gap: var(--fg-space-4); }
  .kit-hero h1 { font-size: clamp(28px, 8vw, 44px); }
  .kit-hero-swatch { min-height: 92px; }
  .kit-sections { gap: 0 var(--fg-space-2); }
}

</style>
