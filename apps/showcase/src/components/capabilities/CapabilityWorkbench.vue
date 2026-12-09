<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { VCatalogFilter } from '@veyra-ui/theme-soft-relief/catalog-filter'
import '@veyra-ui/theme-soft-relief/catalog-filter.css'
// The Studio's control set is broad; load one shared stylesheet rather than many small requests.
import '../../styles/studio-controls.css'
import '@veyra-ui/theme-soft-relief/components'
import { useI18n } from 'vue-i18n'
import {
  CopyDocument,
  RefreshLeft,
  Switch,
  Expand,
  Fold,
  Search,
} from '@element-plus/icons-vue'
import { VButton } from '@veyra-ui/theme-soft-relief/button'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import { VInput } from '@veyra-ui/theme-soft-relief/input'
import { VOption, VSelect } from '@veyra-ui/theme-soft-relief/form-controls'
import CapabilityPreviewStage, { type StageStyleId } from './CapabilityPreviewStage.vue'
import ParameterSchemaForm from './ParameterSchemaForm.vue'
import CodeBlock from '../CodeBlock.vue'
import { useSiteTheme } from '../../composables/useSiteTheme'
import { INTERACTION_SUBCATEGORIES } from '../../data/themeTaxonomy'
import {
  SHARED_CAPABILITIES,
  applyColorOverrideToParams,
  buildParameterInterfaceCode,
  buildStandaloneUsageCode,
  buildUsageCode,
  getDefaultParams,
  getEffectSubpath,
  getThemeAdaptedParams,
  isColorParameter,
  type SharedCapabilityRecord,
} from '../../data/sharedCapabilities'

interface SavedCustomPreset {
  id: string
  name: string
  params: Record<string, unknown>
}

type ThemeStyleChoice =
  | 'site-auto'
  | 'sr-light'
  | 'sr-dark'
  | 'fg-smoked'
  | 'fg-rose'
  | 'fg-lavender'

const props = defineProps<{
  capability: SharedCapabilityRecord
  initialStyle?: ThemeStyleChoice
}>()

const emit = defineEmits<{
  selectCapability: [id: string]
}>()

const { locale } = useI18n()
const { siteThemeMode } = useSiteTheme()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (lang.value === 'zh' ? zh : en)

type PanelId = 'A' | 'B'
const panelIds = ['A', 'B'] as const
const selectedPanel = ref<PanelId>('A')

function createPanel(theme: ThemeStyleChoice) {
  return {
    theme,
    params: buildParamsForTheme(theme),
    preset: 'default',
    carrier: props.capability.applicableCarriers[0] ?? 'Button',
  }
}

const initialStyle = props.initialStyle ?? 'site-auto'
const panels = reactive({ A: createPanel(initialStyle), B: createPanel(initialStyle) })
const editing = computed(() => panels[selectedPanel.value])
const activeParams = computed({
  get: () => editing.value.params,
  set: params => { editing.value.params = params },
})
const activeBehaviorPresetId = computed({
  get: () => editing.value.preset,
  set: preset => { editing.value.preset = preset },
})
const activeThemeChoice = computed(() => editing.value.theme)
const customPresetName = ref('')
const customPresets = ref<SavedCustomPreset[]>([])

const dirSearch = ref('')

// Studio layout & modes (Fullscreen & duplicate Dev Mapping button removed!)
const leftCollapsed = ref(false)
const rightCollapsed = ref(false)
const compareMode = ref(false)
watch(compareMode, enabled => { if (!enabled) selectedPanel.value = 'A' })
const activeDocTab = ref<'overview' | 'development'>('overview')
const copiedConfig = ref(false)
const saveFeedback = ref('')

const storageKey = computed(() => `veyra:cap-sandbox-presets:${props.capability.id}`)
const effectSubpath = computed(() => getEffectSubpath(props.capability.id))
const isFlatGlassExcluded = computed(
  () => props.capability.id === 'interaction-motion.material.liquid-refraction',
)

type ThemeFamilyId = 'soft-relief' | 'flat-glass'

interface ThemePaletteOption {
  id: Exclude<ThemeStyleChoice, 'site-auto'>
  zh: string
  en: string
  dot: string
}

const themeFamilies = computed<Array<{
  id: ThemeFamilyId
  zh: string
  en: string
  palettes: ThemePaletteOption[]
}>>(() => {
  const families: Array<{ id: ThemeFamilyId; zh: string; en: string; palettes: ThemePaletteOption[] }> = [
    {
      id: 'soft-relief',
      zh: '柔感浮雕 (Soft Relief)',
      en: 'Soft Relief',
      palettes: [
        { id: 'sr-light', zh: '浅色 · 暖珀', en: 'Light · Amber', dot: '#ff9e12' },
        { id: 'sr-dark', zh: '深色 · 蓝紫', en: 'Dark · Indigo', dot: '#6c78ff' },
      ],
    },
  ]
  if (!isFlatGlassExcluded.value) {
    families.push({
      id: 'flat-glass',
      zh: '极简玻璃 (Flat Glass)',
      en: 'Flat Glass',
      palettes: [
        { id: 'fg-smoked', zh: '烟熏', en: 'Smoked', dot: '#f56a1c' },
        { id: 'fg-rose', zh: '玫瑰', en: 'Rose', dot: '#e07a9a' },
        { id: 'fg-lavender', zh: '薰衣草', en: 'Lavender', dot: '#7b86c9' },
      ],
    })
  }
  return families
})

const siteAutoDot = computed(() => (siteThemeMode.value === 'dark' ? '#6c78ff' : '#ff9e12'))

const activeThemeFamily = computed<ThemeFamilyId | null>(() => {
  if (activeThemeChoice.value === 'site-auto') return null
  return activeThemeChoice.value.startsWith('fg-') ? 'flat-glass' : 'soft-relief'
})

const selectedFamilyPalettes = computed<ThemePaletteOption[]>(() => {
  const familyId: ThemeFamilyId = activeThemeFamily.value ?? 'soft-relief'
  return themeFamilies.value.find(group => group.id === familyId)?.palettes ?? []
})

function selectThemeFamily(familyId: ThemeFamilyId | '') {
  if (!familyId) {
    selectThemeStyle('site-auto')
    return
  }
  if (familyId === 'soft-relief') {
    selectThemeStyle(siteThemeMode.value === 'dark' ? 'sr-dark' : 'sr-light')
    return
  }
  const family = themeFamilies.value.find(group => group.id === familyId)
  if (family?.palettes[0]) selectThemeStyle(family.palettes[0].id)
}

function stageStyle(choice: ThemeStyleChoice): StageStyleId {
  switch (choice) {
    case 'site-auto':
      return siteThemeMode.value === 'dark' ? 'soft-relief-dark' : 'soft-relief-light'
    case 'sr-light':
      return 'soft-relief-light'
    case 'sr-dark':
      return 'soft-relief-dark'
    case 'fg-smoked':
      return 'flat-glass-smoked'
    case 'fg-rose':
      return 'flat-glass-rose'
    case 'fg-lavender':
      return 'flat-glass-lavender'
  }
}

const targetThemeId = computed(() =>
  stageStyle(activeThemeChoice.value).startsWith('flat-glass') ? 'flat-glass' : 'soft-relief',
)

function resolveThemeColors(choice: ThemeStyleChoice): { primary: string; secondary: string; themeId: 'soft-relief' | 'flat-glass' } {
  const effective = choice === 'site-auto' ? (siteThemeMode.value === 'dark' ? 'sr-dark' : 'sr-light') : choice
  switch (effective) {
    case 'sr-dark':
      return { primary: '#6c78ff', secondary: '#c5ccff', themeId: 'soft-relief' }
    case 'fg-smoked':
      return { primary: '#f56a1c', secondary: '#fab18a', themeId: 'flat-glass' }
    case 'fg-rose':
      return { primary: '#e07a9a', secondary: '#f5b8cb', themeId: 'flat-glass' }
    case 'fg-lavender':
      return { primary: '#7b86c9', secondary: '#bcc5ee', themeId: 'flat-glass' }
    case 'sr-light':
    default:
      return { primary: '#ff9e12', secondary: '#ffe2ad', themeId: 'soft-relief' }
  }
}

const groupedDirectory = computed(() => {
  const term = dirSearch.value.trim().toLowerCase()
  return INTERACTION_SUBCATEGORIES
    .map(sub => ({
      subcategory: sub,
      items: SHARED_CAPABILITIES.filter(cap => {
        if (cap.subcategoryId !== sub.id) return false
        if (!term) return true
        return [cap.name.zh, cap.name.en, cap.id, sub.name.zh, sub.name.en].some(t =>
          t.toLowerCase().includes(term),
        )
      }),
    }))
    .filter(group => group.items.length > 0)
    .map(({ subcategory, items }) => ({
      id: subcategory.id,
      label: subcategory.name[lang.value],
      items: items.map(item => ({ id: item.id, label: item.name[lang.value] })),
    }))
})

function loadCustomPresets() {
  try {
    const raw = localStorage.getItem(storageKey.value)
    customPresets.value = raw ? JSON.parse(raw) : []
  } catch {
    customPresets.value = []
  }
}

function persistCustomPresets() {
  try {
    localStorage.setItem(storageKey.value, JSON.stringify(customPresets.value))
  } catch {
    /* ignore storage quota errors */
  }
}

function buildParamsForTheme(choice: ThemeStyleChoice): Record<string, unknown> {
  const { primary, secondary, themeId } = resolveThemeColors(choice)
  if (themeId) {
    const adapted = getThemeAdaptedParams(themeId, props.capability, primary, secondary)
    if (adapted) return adapted
  }
  return applyColorOverrideToParams(props.capability, getDefaultParams(props.capability), primary, secondary)
}

/** Row 1: Behavior / Intensity preset — modifies ONLY non-color parameters, preserving current theme colors! */
function applyBehaviorPreset(presetId: string, motionParams?: Record<string, unknown>) {
  const current = { ...activeParams.value }
  const baseDefaults = getDefaultParams(props.capability)
  const next: Record<string, unknown> = {}

  for (const [key, field] of Object.entries(props.capability.parameterContract)) {
    if (isColorParameter(key, field)) {
      next[key] = current[key] ?? baseDefaults[key]
    } else if (key === 'surfaceClass') {
      next[key] = current[key] ?? baseDefaults[key]
    } else if (motionParams && key in motionParams) {
      next[key] = motionParams[key]
    } else {
      next[key] = baseDefaults[key]
    }
  }
  activeParams.value = next
  activeBehaviorPresetId.value = presetId
  saveFeedback.value = ''
}

/** Row 2: Theme Style & Canvas preset — switches stage theme + theme color while keeping chosen behavior preset! */
function selectThemeStyle(choice: ThemeStyleChoice, panel = editing.value) {
  panel.theme = choice
  const { primary, secondary, themeId } = resolveThemeColors(choice)

  if (panel.preset === 'default') {
    panel.params = buildParamsForTheme(choice)
  } else {
    const next = applyColorOverrideToParams(props.capability, panel.params, primary, secondary)
    if ('surfaceClass' in props.capability.parameterContract) {
      next.surfaceClass = themeId === 'flat-glass' ? 'fg-glass' : (themeId === 'soft-relief' ? 'mg-soft-raised' : '')
    }
    panel.params = next
  }
  saveFeedback.value = ''
}

function resetToDefault() {
  activeBehaviorPresetId.value = 'default'
  activeParams.value = buildParamsForTheme(activeThemeChoice.value)
  saveFeedback.value = ''
}

function saveCustomPreset() {
  const name = customPresetName.value.trim() || `${copy('自定义', 'Custom')} ${customPresets.value.length + 1}`
  const id = `custom-${Date.now()}`
  customPresets.value = [...customPresets.value, { id, name, params: { ...activeParams.value } }]
  persistCustomPresets()
  activeBehaviorPresetId.value = id
  customPresetName.value = ''
  saveFeedback.value = copy(`已保存「${name}」（仅保存在本地工作台）`, `Saved "${name}" locally.`)
}

function applyCustomPreset(custom: SavedCustomPreset) {
  activeParams.value = { ...getDefaultParams(props.capability), ...custom.params }
  activeBehaviorPresetId.value = custom.id
}

function removeCustomPreset(id: string) {
  customPresets.value = customPresets.value.filter(item => item.id !== id)
  persistCustomPresets()
  for (const panel of Object.values(panels)) if (panel.preset === id) panel.preset = 'custom'
}

async function copyCurrentConfig() {
  const text = JSON.stringify(activeParams.value, null, 2)
  try {
    await navigator.clipboard.writeText(text)
    copiedConfig.value = true
    window.setTimeout(() => { copiedConfig.value = false }, 1800)
  } catch {
    copiedConfig.value = false
  }
}

const tsInterfaceCode = computed(() => buildParameterInterfaceCode(props.capability))
const standaloneUsageCode = computed(() => buildStandaloneUsageCode(props.capability, activeParams.value))
const themeUsageCode = computed(() => buildUsageCode(props.capability, activeParams.value, targetThemeId.value))
const activeConfigJson = computed(() => JSON.stringify(activeParams.value, null, 2))

watch(siteThemeMode, () => {
  for (const panel of Object.values(panels)) {
    if (panel.theme === 'site-auto') selectThemeStyle('site-auto', panel)
  }
})

watch(() => props.initialStyle, style => {
  if (!style) return
  for (const panel of Object.values(panels)) selectThemeStyle(style, panel)
})

watch(
  () => props.capability.id,
  () => {
    loadCustomPresets()
    for (const id of panelIds) {
      const choice = panels[id].theme
      panels[id] = createPanel(isFlatGlassExcluded.value && choice.startsWith('fg-') ? 'site-auto' : choice)
    }
    selectedPanel.value = 'A'
    saveFeedback.value = ''
  },
  { immediate: true },
)
</script>

<template>
  <div class="studio-shell" :data-workbench-capability="capability.id" data-studio-module="studio">
    <!-- Clean Studio Top Bar (No Fullscreen button, no duplicate Dev Mapping button!) -->
    <header class="studio-topbar mg-soft-raised">
      <div class="studio-topbar-left">
        <button
          type="button"
          class="studio-icon-btn"
          :title="leftCollapsed ? copy('展开目录栏', 'Expand directory') : copy('折叠目录栏', 'Collapse directory')"
          @click="leftCollapsed = !leftCollapsed"
        >
          <VIcon aria-hidden="true"><component :is="leftCollapsed ? Expand : Fold" /></VIcon>
        </button>
        <div class="studio-title-group">
          <h2>{{ capability.name[lang] }}</h2>
          <span class="studio-sub-badge">{{ capability.subcategory[lang] }}</span>
        </div>
      </div>

      <div class="studio-topbar-actions">
        <button
          type="button"
          class="studio-tool-btn"
          :class="{ 'is-on': compareMode }"
          data-studio-action="compare"
          @click="compareMode = !compareMode"
        >
          <VIcon aria-hidden="true"><Switch /></VIcon>
          <span>{{ copy('A/B 对比', 'A/B Compare') }}</span>
        </button>
        <button
          type="button"
          class="studio-icon-btn"
          :title="rightCollapsed ? copy('展开参数检查器', 'Expand inspector') : copy('折叠参数检查器', 'Collapse inspector')"
          @click="rightCollapsed = !rightCollapsed"
        >
          <VIcon aria-hidden="true"><component :is="rightCollapsed ? Fold : Expand" /></VIcon>
        </button>
      </div>
    </header>

    <!-- 3-Column Studio Layout -->
    <div
      class="studio-grid"
      :class="{ 'is-left-collapsed': leftCollapsed, 'is-right-collapsed': rightCollapsed }"
    >
      <!-- Left Column: Dedicated 21-Capability Categorized Directory -->
      <aside v-show="!leftCollapsed" class="studio-left mg-soft-raised">
        <section class="studio-rail-block studio-dir-block">
          <h3 class="studio-directory-title">{{ copy(`能力目录 (${SHARED_CAPABILITIES.length})`, `Effects Directory (${SHARED_CAPABILITIES.length})`) }}</h3>
          <VInput
            v-model="dirSearch"
            size="small"
            clearable
            :aria-label="copy('搜索动效能力', 'Search effects')"
            :prefix-icon="Search"
            :placeholder="copy('搜索动效能力…', 'Search effects…')"
          />
          <VCatalogFilter
            mode="accordion"
            :accordion="false"
            :groups="groupedDirectory"
            :model-value="capability.id"
            :searching="!!dirSearch.trim()"
            :aria-label="copy(`能力目录 (${SHARED_CAPABILITIES.length})`, `Effects Directory (${SHARED_CAPABILITIES.length})`)"
            :empty-label="copy('没有匹配的能力', 'No matching effects')"
            item-data-attr="data-cap-select"
            @select="emit('selectCapability', $event)"
          />
        </section>
      </aside>

      <!-- Center Column: Stage (with embedded Carrier HUD) + 2-Tier Orthogonal Presets + Single Dev Mapping Tab -->
      <main class="studio-center">
        <div v-if="!compareMode" class="studio-canvas-wrap">
          <CapabilityPreviewStage
            v-model:carrier="panels.A.carrier"
            :capability="capability"
            :params="activeParams"
            :stage-style="stageStyle(panels.A.theme)"
            spacious
          />
        </div>

        <div v-else class="studio-compare-grid" data-studio-compare-grid>
          <div
            v-for="id in panelIds" :key="id"
            class="studio-compare-pane" :class="{ 'is-editing': selectedPanel === id }"
            @pointerdown.capture="selectedPanel = id" @click.capture="selectedPanel = id" @focusin="selectedPanel = id"
          >
            <CapabilityPreviewStage
              v-model:carrier="panels[id].carrier"
              :capability="capability" :params="panels[id].params"
              :stage-style="stageStyle(panels[id].theme)" compact
            >
              <template #bar-label>
                <span class="studio-stage-badge" :class="{ 'is-active': selectedPanel === id }">
                  {{ copy(`样板 ${id}`, `Panel ${id}`) }}{{ selectedPanel === id ? copy(' · 当前编辑', ' · Editing') : '' }}
                </span>
              </template>
            </CapabilityPreviewStage>
          </div>
        </div>

        <!-- Orthogonal 2-Tier Presets Panel -->
        <section class="studio-presets mg-soft-raised">
          <div class="studio-presets-head">
            <strong>{{ copy('正交预设 · Presets', 'Orthogonal Presets') }} {{ compareMode ? copy(`· 样板 ${selectedPanel}`, `· Panel ${selectedPanel}`) : '' }}</strong>
            <div class="studio-presets-utils">
              <button type="button" class="studio-mini-btn" @click="resetToDefault">
                <VIcon aria-hidden="true"><RefreshLeft /></VIcon>
                {{ copy('重置', 'Reset') }}
              </button>
              <button type="button" class="studio-mini-btn" @click="copyCurrentConfig">
                <VIcon aria-hidden="true"><CopyDocument /></VIcon>
                {{ copiedConfig ? copy('已复制', 'Copied') : copy('复制 JSON', 'Copy JSON') }}
              </button>
            </div>
          </div>

          <!-- Row 1: Behavior / Intensity / Mode Presets (color-agnostic!) -->
          <div class="studio-preset-tier" data-preset-tier="behavior">
            <span class="studio-tier-label">{{ copy('行为与程度', 'Behavior') }}</span>
            <div class="studio-preset-chips">
              <button
                type="button"
                class="studio-preset-pill"
                :class="{ 'is-active': activeBehaviorPresetId === 'default' }"
                data-preset-id="default"
                @click="applyBehaviorPreset('default')"
              >
                {{ copy('默认均衡', 'Default') }}
              </button>
              <button
                v-for="preset in capability.presets"
                :key="preset.id"
                type="button"
                class="studio-preset-pill"
                :class="{ 'is-active': activeBehaviorPresetId === preset.id }"
                :data-preset-id="preset.id"
                :title="preset.description[lang]"
                @click="applyBehaviorPreset(preset.id, preset.params)"
              >
                {{ preset.name[lang] }}
              </button>
              <span v-for="custom in customPresets" :key="custom.id" class="studio-custom-wrap">
                <button
                  type="button"
                  class="studio-preset-pill is-custom"
                  :class="{ 'is-active': activeBehaviorPresetId === custom.id }"
                  @click="applyCustomPreset(custom)"
                >
                  {{ custom.name }}
                </button>
                <button type="button" class="studio-custom-del" :aria-label="copy('删除预设', 'Remove preset')" @click="removeCustomPreset(custom.id)">×</button>
              </span>
            </div>
          </div>

          <!-- Row 2: Cascaded Theme Family Filter + Inline Palette Swatches -->
          <div class="studio-preset-tier" data-preset-tier="theme">
            <span class="studio-tier-label">{{ copy('主题风格', 'Theme Style') }}</span>
            <div class="studio-theme-cascade">
              <button
                type="button"
                class="studio-preset-pill"
                :class="{ 'is-active': activeThemeChoice === 'site-auto' }"
                data-theme-choice="site-auto"
                @click="selectThemeStyle('site-auto')"
              >
                <span class="studio-color-dot" :style="{ background: siteAutoDot }" />
                {{ copy('跟随官网', 'Site Auto') }}
              </button>

              <VSelect
                :model-value="activeThemeFamily ?? undefined"
                filterable
                clearable
                size="small"
                :popper-class="siteThemeMode === 'dark' ? 'mg-popper mg-popper--dark' : 'mg-popper'"
                :placeholder="copy('筛选主题系列…', 'Filter theme family…')"
                :aria-label="copy('筛选主题系列', 'Filter theme family')"
                style="width: min(100%, 205px)"
                @update:model-value="selectThemeFamily(($event ?? '') as ThemeFamilyId | '')"
              >
                <VOption
                  v-for="fam in themeFamilies"
                  :key="fam.id"
                  :value="fam.id"
                  :label="copy(fam.zh, fam.en)"
                />
              </VSelect>

              <div class="studio-preset-chips" role="group" :aria-label="copy('主题配色与模式', 'Theme palettes')">
                <button
                  v-for="palette in selectedFamilyPalettes"
                  :key="palette.id"
                  type="button"
                  class="studio-preset-pill"
                  :class="{ 'is-active': activeThemeChoice === palette.id }"
                  :data-theme-choice="palette.id"
                  @click="selectThemeStyle(palette.id)"
                >
                  <span class="studio-color-dot" :style="{ background: palette.dot }" />
                  {{ copy(palette.zh, palette.en) }}
                </button>
              </div>
            </div>
          </div>

          <div class="studio-save-row">
            <VInput
              v-model="customPresetName"
              size="small"
              :placeholder="copy('命名并保存当前组合为本地自定义预设…', 'Name & save current params locally…')"
            />
            <VButton size="small" data-wb-action="save-preset" @click="saveCustomPreset">{{ copy('保存预设', 'Save') }}</VButton>
          </div>
          <p v-if="saveFeedback" class="studio-feedback" role="status">{{ saveFeedback }}</p>
        </section>

        <!-- Single Clean Info & Dev Mapping Panel (zero duplicate Dev Mapping buttons!) -->
        <section class="studio-info-panel mg-soft-raised">
          <nav class="billing-toggle studio-info-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              :aria-selected="activeDocTab === 'overview'"
              :class="{ active: activeDocTab === 'overview' }"
              @click="activeDocTab = 'overview'"
            >
              {{ copy('概览与组合边界', 'Semantics & Constraints') }}
            </button>
            <button
              type="button"
              role="tab"
              data-doc-tab="development"
              :aria-selected="activeDocTab === 'development'"
              :class="{ active: activeDocTab === 'development' }"
              @click="activeDocTab = 'development'"
            >
              {{ copy('开发映射与代码', 'Developer Mapping & Code') }}
            </button>
          </nav>

          <div v-if="activeDocTab === 'overview'" class="studio-tab-body">
            <p class="studio-overview-desc">{{ capability.description[lang] }}</p>
            <p v-if="capability.scenarios" class="studio-overview-scene">
              <strong>{{ copy('适用场景：', 'Scenarios: ') }}</strong>{{ capability.scenarios[lang] }}
            </p>
            <div class="studio-meta-chips">
              <span>{{ copy('运动模型', 'Model') }}: <code>{{ capability.motionModel }}</code></span>
              <span>{{ copy('触发方式', 'Triggers') }}: <code>{{ capability.triggers.join(' / ') }}</code></span>
              <span>{{ copy('版本', 'Version') }}: <code>v{{ capability.version }}</code></span>
              <span v-if="capability.compositionConstraints.length">
                {{ copy('同节点互斥', 'Conflicts') }}: <code>{{ capability.compositionConstraints.map(c => c.conflictWith.split('.').pop()).join(', ') }}</code>
              </span>
            </div>
          </div>

          <div v-else class="studio-tab-body">
            <div class="studio-dev-meta">
              <span>{{ copy('独立包入口', 'Package') }}: <code>@veyra-ui/effects/{{ effectSubpath }}</code></span>
              <span>{{ copy('接口', 'API') }}: <code>{{ capability.lifecycle.attachApi }}</code></span>
            </div>
            <CodeBlock
              :tabs="[
                { label: '@veyra-ui/effects', code: standaloneUsageCode },
                { label: copy(`主题快捷入口 (${targetThemeId})`, `Theme helper (${targetThemeId})`), code: themeUsageCode },
                { label: copy('当前参数 JSON', 'Active JSON'), code: activeConfigJson },
                { label: 'TypeScript', code: tsInterfaceCode },
              ]"
            />
          </div>
        </section>
      </main>

      <!-- Right Column: Grouped Parameter Inspector (accent follows site Light Amber / Dark Indigo!) -->
      <aside v-show="!rightCollapsed" class="studio-right mg-soft-raised">
        <div class="studio-inspector-head">
          <div>
            <h3>{{ copy('参数检查器', 'Inspector') }}{{ compareMode ? copy(` · 样板 ${selectedPanel}`, ` · Panel ${selectedPanel}`) : '' }}</h3>
            <small>{{ Object.keys(capability.parameterContract).length }} {{ copy('项参数', 'params') }}</small>
          </div>
          <button type="button" class="studio-mini-btn" @click="resetToDefault">
            <VIcon aria-hidden="true"><RefreshLeft /></VIcon>
            {{ copy('全部重置', 'Reset all') }}
          </button>
        </div>

        <div class="studio-inspector-scroll">
          <ParameterSchemaForm
            :schema="capability.parameterContract"
            :model-value="activeParams"
            compact
            @update:model-value="next => { activeParams = next; activeBehaviorPresetId = 'custom' }"
          />
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.studio-compare-pane.is-editing { outline: 2px solid var(--accent, #767cff); outline-offset: 2px; border-radius: 16px; }
.studio-shell {
  display: grid;
  gap: 16px;
}

.studio-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
}

.studio-topbar-left,
.studio-topbar-actions,
.studio-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.studio-title-group h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 650;
  color: var(--fg);
}

.studio-sub-badge {
  font-size: 11.5px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  color: var(--accent);
  background: rgb(var(--glow, 255 158 18) / 0.14);
}

.studio-icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 0;
  background: color-mix(in srgb, var(--fg) 6%, transparent);
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.studio-icon-btn:hover {
  color: var(--fg);
  background: color-mix(in srgb, var(--fg) 11%, transparent);
}

.studio-tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 13px;
  border-radius: 10px;
  border: 0;
  background: color-mix(in srgb, var(--fg) 6%, transparent);
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.studio-tool-btn:hover {
  color: var(--fg);
  background: color-mix(in srgb, var(--fg) 11%, transparent);
}

.studio-tool-btn.is-on {
  color: var(--fg);
  background: rgb(var(--glow, 255 158 18) / 0.18);
  box-shadow: inset 0 0 0 1px rgb(var(--glow, 255 158 18) / 0.45);
}

.studio-grid {
  display: grid;
  grid-template-columns: 236px minmax(0, 1fr) 304px;
  gap: 16px;
  align-items: start;
}

.studio-grid.is-left-collapsed {
  grid-template-columns: minmax(0, 1fr) 304px;
}

.studio-grid.is-right-collapsed {
  grid-template-columns: 236px minmax(0, 1fr);
}

.studio-grid.is-left-collapsed.is-right-collapsed {
  grid-template-columns: minmax(0, 1fr);
}

.studio-left,
.studio-right {
  padding: 14px;
  position: sticky;
  top: 88px;
  max-height: calc(100vh - 104px);
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow: hidden;
}

.studio-rail-block {
  display: grid;
  gap: 10px;
  min-height: 0;
}

.studio-dir-block {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.studio-directory-title {
  margin: 0;
  font-size: var(--uds-type-body-size, 16px);
  font-weight: 600;
  line-height: var(--uds-type-body-leading, 1.5);
  text-align: start;
}

.studio-rail-title {
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
}

.studio-inspector-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 4px;
}

.studio-center {
  min-width: 0;
  display: grid;
  gap: 16px;
}

.studio-compare-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.studio-stage-badge {
  display: inline-flex;
  align-items: center;
  font-size: 11.5px;
  font-weight: 650;
  padding: 3px 9px;
  border-radius: 999px;
  color: var(--stage-muted, var(--muted));
  background: color-mix(in srgb, var(--fg) 8%, transparent);
}

.studio-stage-badge.is-active {
  color: var(--stage-fg, var(--fg));
  background: rgb(var(--glow, 255 158 18) / 0.18);
}

.studio-theme-cascade {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

/* 2-Tier Orthogonal Presets */
.studio-presets {
  padding: 16px 18px;
  display: grid;
  gap: 13px;
}

.studio-presets-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.studio-presets-head strong {
  font-size: 14px;
  color: var(--fg);
}

.studio-presets-utils {
  display: inline-flex;
  gap: 8px;
}

.studio-mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 8px;
  border: 0;
  background: color-mix(in srgb, var(--fg) 6%, transparent);
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.studio-mini-btn:hover {
  color: var(--fg);
  background: color-mix(in srgb, var(--fg) 11%, transparent);
}

.studio-preset-tier {
  display: grid;
  grid-template-columns: 78px minmax(0, 1fr);
  align-items: start;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.studio-tier-label {
  padding-top: 5px;
  font-size: 11.5px;
  font-weight: 650;
  color: var(--muted);
}

.studio-preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.studio-preset-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;
  transition: color 140ms ease, border-color 140ms ease, background 140ms ease;
}

.studio-preset-pill:hover {
  color: var(--fg);
  border-color: var(--strong-line, var(--line));
}

.studio-preset-pill.is-active {
  color: var(--fg);
  font-weight: 650;
  border-color: rgb(var(--glow, 255 158 18));
  background: rgb(var(--glow, 255 158 18) / 0.16);
}

.studio-color-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
}

.studio-custom-wrap {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.studio-custom-del {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 0;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

.studio-save-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  padding-top: 6px;
}

.studio-feedback {
  margin: 0;
  font-size: 12px;
  color: var(--accent);
}

/* Info & Dev Mapping */
.studio-info-panel {
  padding: 16px 18px;
  display: grid;
  gap: 14px;
}

.studio-info-tabs {
  display: inline-flex;
  justify-self: start;
  gap: 4px;
  padding: 4px !important;
  border-radius: 13px !important;
}

.studio-info-tabs button {
  padding: 6px 14px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.studio-tab-body {
  display: grid;
  gap: 10px;
}

.studio-overview-desc,
.studio-overview-scene {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--muted);
}

.studio-overview-scene strong {
  color: var(--fg);
}

.studio-meta-chips,
.studio-dev-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--muted);
}

.studio-meta-chips code,
.studio-dev-meta code {
  color: var(--accent);
  font-family: 'DM Mono', monospace;
}

.studio-inspector-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
}

.studio-inspector-head h3 {
  margin: 0;
  font-size: 14.5px;
  color: var(--fg);
}

.studio-inspector-head small {
  font-size: 11.5px;
  color: var(--muted);
}

@media (max-width: 1160px) {
  .studio-grid {
    grid-template-columns: 1fr;
  }
  .studio-left,
  .studio-right {
    position: static;
    max-height: none;
  }
  .studio-compare-grid {
    grid-template-columns: 1fr;
  }
}
</style>
