<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CopyDocument, RefreshLeft, CollectionTag } from '@element-plus/icons-vue'
import CapabilityPreviewStage from './CapabilityPreviewStage.vue'
import ParameterSchemaForm from './ParameterSchemaForm.vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import CodeBlock from '../CodeBlock.vue'
import {
  THEME_CAPABILITY_BUNDLES,
  buildParameterInterfaceCode,
  buildThemeConfigPatch,
  buildUsageCode,
  getDefaultParams,
  getThemeReferencesForCapability,
  type SharedCapabilityRecord,
} from '../../data/sharedCapabilities'

interface SavedCustomPreset {
  id: string
  name: string
  params: Record<string, unknown>
}

const props = defineProps<{
  capability: SharedCapabilityRecord
}>()

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const activeParams = ref<Record<string, unknown>>(getDefaultParams(props.capability))
const activePresetId = ref<string>('default')
const customPresetName = ref('')
const customPresets = ref<SavedCustomPreset[]>([])
const targetThemeId = ref<string>('flat-glass')
const copiedConfig = ref(false)
const saveFeedback = ref('')

const storageKey = computed(() => `veyra:cap-sandbox-presets:${props.capability.id}`)
const themeRefs = computed(() => getThemeReferencesForCapability(props.capability.id))
const previewSurface = computed<'flat-glass' | 'liquid-glass'>(() =>
  targetThemeId.value === 'liquid-glass' ? 'liquid-glass' : 'flat-glass',
)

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

function resetToDefault() {
  activeParams.value = getDefaultParams(props.capability)
  activePresetId.value = 'default'
  saveFeedback.value = ''
}

function applyBuiltInPreset(presetId: string, params: Record<string, unknown>) {
  activeParams.value = { ...getDefaultParams(props.capability), ...params }
  activePresetId.value = presetId
  saveFeedback.value = ''
}

function applyThemePreset(themeId: string, params: Record<string, unknown>) {
  targetThemeId.value = themeId
  activeParams.value = { ...getDefaultParams(props.capability), ...params }
  activePresetId.value = `theme:${themeId}`
  saveFeedback.value = ''
}

function saveCustomPreset() {
  const name = customPresetName.value.trim() || `${copy('自定义预设', 'Custom')} ${customPresets.value.length + 1}`
  const id = `custom-${Date.now()}`
  customPresets.value = [...customPresets.value, { id, name, params: { ...activeParams.value } }]
  persistCustomPresets()
  activePresetId.value = id
  customPresetName.value = ''
  saveFeedback.value = copy(`已保存实验预设「${name}」（仅保存在本地实验台，不修改共享默认值与已有主题）`, `Saved "${name}" locally (defaults and theme configs remain untouched).`)
}

function removeCustomPreset(id: string) {
  customPresets.value = customPresets.value.filter(item => item.id !== id)
  persistCustomPresets()
  if (activePresetId.value === id) activePresetId.value = 'custom'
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
const usageCode = computed(() => buildUsageCode(props.capability, activeParams.value, targetThemeId.value))
const activeConfigJson = computed(() => JSON.stringify(activeParams.value, null, 2))
const themePatchCode = computed(() => buildThemeConfigPatch(props.capability, activeParams.value, targetThemeId.value))

watch(
  () => props.capability.id,
  () => {
    resetToDefault()
    loadCustomPresets()
    const firstRef = themeRefs.value.find(item => item.mode === 'direct')
    if (firstRef) targetThemeId.value = firstRef.themeId
  },
  { immediate: true },
)
</script>

<template>
  <div class="workbench" :data-workbench-capability="capability.id">
    <header class="wb-header">
      <div>
        <div class="wb-badges">
          <span class="fg-tag">{{ capability.subcategory[lang] }}</span>
          <span class="fg-tag">v{{ capability.version }}</span>
          <span class="fg-tag">{{ capability.motionModel }}</span>
          <span v-for="trigger in capability.triggers" :key="trigger" class="fg-tag">{{ trigger }}</span>
        </div>
        <h2>{{ capability.name[lang] }}</h2>
        <code class="wb-id">{{ capability.id }}</code>
        <p class="wb-desc">{{ capability.description[lang] }}</p>
      </div>
    </header>

    <div class="wb-grid">
      <div class="wb-left">
        <CapabilityPreviewStage
          :capability="capability"
          :params="activeParams"
          :surface-variant="previewSurface"
        />

        <div class="wb-presets fg-surface fg-surface--compact">
          <div class="wb-presets-head">
            <strong><ElIcon aria-hidden="true"><CollectionTag /></ElIcon> {{ copy('预设与实验配置', 'Presets & Sandbox Config') }}</strong>
            <div class="wb-preset-actions">
              <button type="button" class="wb-btn" data-wb-action="reset" @click="resetToDefault">
                <ElIcon aria-hidden="true"><RefreshLeft /></ElIcon>{{ copy('恢复默认', 'Reset default') }}
              </button>
              <button type="button" class="wb-btn" data-wb-action="copy-json" @click="copyCurrentConfig">
                <ElIcon aria-hidden="true"><CopyDocument /></ElIcon>{{ copiedConfig ? copy('已复制 JSON', 'Copied JSON') : copy('复制当前配置', 'Copy JSON') }}
              </button>
            </div>
          </div>

          <div class="wb-preset-chips">
            <button
              type="button"
              class="wb-chip"
              :class="{ 'is-active': activePresetId === 'default' }"
              data-preset-id="default"
              @click="resetToDefault"
            >{{ copy('默认配置', 'Default') }}</button>

            <button
              v-for="preset in capability.presets"
              :key="preset.id"
              type="button"
              class="wb-chip"
              :class="{ 'is-active': activePresetId === preset.id }"
              :data-preset-id="preset.id"
              :title="preset.description[lang]"
              @click="applyBuiltInPreset(preset.id, preset.params)"
            >{{ preset.name[lang] }}</button>

            <button
              v-for="refTheme in themeRefs.filter(r => r.params)"
              :key="'theme-' + refTheme.themeId"
              type="button"
              class="wb-chip is-theme"
              :class="{ 'is-active': activePresetId === 'theme:' + refTheme.themeId }"
              :data-preset-id="'theme:' + refTheme.themeId"
              @click="applyThemePreset(refTheme.themeId, refTheme.params!)"
            >{{ copy('主题', 'Theme') }} · {{ refTheme.themeId }}</button>

            <span v-for="custom in customPresets" :key="custom.id" class="wb-custom-chip">
              <button
                type="button"
                class="wb-chip"
                :class="{ 'is-active': activePresetId === custom.id }"
                :data-preset-id="custom.id"
                @click="applyBuiltInPreset(custom.id, custom.params)"
              >{{ custom.name }}</button>
              <button type="button" class="wb-chip-del" :aria-label="copy('删除预设', 'Delete preset')" @click="removeCustomPreset(custom.id)">×</button>
            </span>
          </div>

          <div class="wb-save-row">
            <ElInput
              v-model="customPresetName"
              size="small"
              :placeholder="copy('输入预设名称，保存当前实验参数…', 'Name current config to save custom preset…')"
            />
            <ElButton size="small" data-wb-action="save-preset" @click="saveCustomPreset">{{ copy('保存自定义预设', 'Save preset') }}</ElButton>
          </div>
          <p v-if="saveFeedback" class="wb-feedback" role="status">{{ saveFeedback }}</p>
        </div>

        <div class="wb-themes fg-surface fg-surface--compact">
          <div class="wb-presets-head">
            <strong>{{ copy('主题引用关系与参数隔离', 'Theme References & Target Theme Export') }}</strong>
            <ElSelect v-model="targetThemeId" size="small" popper-class="fg-ep-popper" style="width: 180px" :aria-label="copy('选择目标主题', 'Target theme')">
              <ElOption
                v-for="bundle in THEME_CAPABILITY_BUNDLES"
                :key="bundle.themeId"
                :label="bundle.name[lang]"
                :value="bundle.themeId"
              />
            </ElSelect>
          </div>

          <ul v-if="themeRefs.length" class="wb-ref-list">
            <li v-for="refItem in themeRefs" :key="refItem.themeId">
              <div>
                <strong>{{ refItem.name[lang] }}</strong>
                <span class="fg-tag">{{ refItem.mode === 'direct' ? copy('直接引用', 'Direct') : copy('传递依赖', 'Transitive') }}</span>
              </div>
              <RouterLink :to="refItem.route">{{ copy('查看该主题实景配置 →', 'Open theme showcase →') }}</RouterLink>
            </li>
          </ul>
          <p v-else class="wb-empty-ref">
            {{ copy('当前尚无主题引用此能力；构建时会自动从所有主题包中剔除（Tree-shaking）。', 'No theme currently references this capability; it is automatically excluded from theme bundles.') }}
          </p>
          <p class="wb-isolation-note">
            {{ copy('实验台参数仅影响当前预览与下方目标主题配置片段，绝不直接覆写共享默认值或其他主题。', 'Workbench edits stay isolated to this preview and target theme export snippet — never mutating shared defaults or other themes.') }}
          </p>
        </div>
      </div>

      <aside class="wb-right fg-surface fg-surface--spec">
        <div class="wb-panel-head">
          <h3>{{ copy('参数配置（Schema 自动渲染）', 'Parameters (Schema-driven)') }}</h3>
          <small>{{ Object.keys(capability.parameterContract).length }} {{ copy('项参数', 'params') }}</small>
        </div>
        <ParameterSchemaForm
          :schema="capability.parameterContract"
          :model-value="activeParams"
          @update:model-value="next => { activeParams = next; activePresetId = 'custom' }"
        />
      </aside>
    </div>

    <MaterialShowcaseContainer as="section" class="wb-dev-mapping">
      <template #heading>
        <h3 class="wb-dev-title">{{ copy('开发映射、规范与生命周期（按需展开）', 'Developer Mapping, Constraints & Lifecycle') }}</h3>
      </template>
      <p class="wb-dev-lead">{{ copy('下方代码、类型与主题配置片段与上方实时预览参数 100% 同步。', 'All code snippets, TypeScript types and theme patches below stay synced with the live preview parameters.') }}</p>
      <template #spec>
        <dl class="wb-spec-dl">
          <div><dt>{{ copy('实现入口', 'Entrypoints') }}</dt><dd><code>{{ capability.entrypoints.js }}</code> <code v-if="capability.entrypoints.css">{{ capability.entrypoints.css }}</code></dd></div>
          <div><dt>{{ copy('调用接口', 'Attach API') }}</dt><dd><code>{{ capability.lifecycle.attachApi }}</code></dd></div>
          <div><dt>{{ copy('资源释放', 'Lifecycle cleanup') }}</dt><dd>{{ capability.lifecycle.cleanupNote[lang] }}</dd></div>
          <div><dt>{{ copy('依赖能力', 'Dependencies') }}</dt><dd>{{ capability.dependencies.length ? capability.dependencies.join(', ') : copy('无', 'None') }}</dd></div>
          <div><dt>{{ copy('减弱动效降级', 'Reduced motion') }}</dt><dd>{{ capability.fallbackStrategy.reducedMotion }}</dd></div>
          <div><dt>{{ copy('触屏 / 无 JS 降级', 'Touch / No-JS') }}</dt><dd>{{ capability.fallbackStrategy.touchDevice }} / {{ capability.fallbackStrategy.noJs }}</dd></div>
          <div v-if="capability.compositionConstraints.length">
            <dt>{{ copy('组合限制', 'Composition constraints') }}</dt>
            <dd>
              <ul>
                <li v-for="c in capability.compositionConstraints" :key="c.conflictWith + c.kind">
                  <code>{{ c.conflictWith }}</code> ({{ c.kind }}): {{ c.note }}
                </li>
              </ul>
            </dd>
          </div>
        </dl>
      </template>
      <template #code>
        <CodeBlock
          :tabs="[
            { label: copy('调用示例', 'Usage'), code: usageCode },
            { label: copy('当前参数 JSON', 'Active JSON'), code: activeConfigJson },
            { label: copy('参数类型', 'TypeScript'), code: tsInterfaceCode },
            { label: copy(`目标主题配置 (${targetThemeId})`, `Theme patch (${targetThemeId})`), code: themePatchCode },
          ]"
        />
      </template>
    </MaterialShowcaseContainer>
  </div>
</template>

<style scoped>
.workbench { display: grid; gap: 20px; }
.wb-badges { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.wb-header h2 { margin: 0 0 4px; font-size: 24px; }
.wb-id { font-size: 12px; color: var(--fg-accent-light-5, #fab18a); }
.wb-desc { margin: 8px 0 0; color: var(--fg-text-secondary, #9999a2); font-size: 14px; line-height: 1.7; }
.wb-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(290px, 0.95fr);
  gap: 20px;
  align-items: start;
}
.wb-left { display: grid; gap: 16px; min-width: 0; }
.wb-right { padding: 18px; min-width: 0; }
.wb-panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.08));
}
.wb-panel-head h3 { margin: 0; font-size: 15px; }
.wb-panel-head small { color: var(--fg-text-muted, #85858e); }
.wb-presets,
.wb-themes { padding: 16px; display: grid; gap: 12px; }
.wb-presets-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.wb-presets-head strong { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
.wb-preset-actions,
.wb-preset-chips { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.wb-btn,
.wb-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.14));
  background: transparent;
  color: var(--fg-text-secondary, #9999a2);
  font-size: 12px;
  cursor: pointer;
}
.wb-chip.is-active {
  color: var(--fg-text-primary, #e7e7e9);
  border-color: var(--fg-accent-primary, #f56a1c);
  background: var(--fg-accent-soft, rgba(245, 106, 28, 0.14));
}
.wb-chip.is-theme {
  border-style: dashed;
}
.wb-custom-chip { display: inline-flex; align-items: center; gap: 2px; }
.wb-chip-del {
  background: transparent;
  border: 0;
  color: var(--fg-text-muted, #85858e);
  cursor: pointer;
  padding: 2px 5px;
}
.wb-save-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
.wb-feedback { margin: 0; font-size: 12px; color: var(--fg-status-success, #35d4a0); }
.wb-ref-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
.wb-ref-list li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
}
.wb-ref-list li > div { display: flex; align-items: center; gap: 8px; }
.wb-ref-list a { color: var(--fg-accent-light-5, #fab18a); text-decoration: underline; text-underline-offset: 0.2em; }
.wb-empty-ref,
.wb-isolation-note,
.wb-dev-lead { margin: 0; font-size: 12px; color: var(--fg-text-secondary, #9999a2); line-height: 1.6; }
.wb-dev-mapping { padding-top: 16px; border-top: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.08)); }
.wb-dev-title { margin: 0 0 6px; font-size: 15px; }
.wb-spec-dl { display: grid; gap: 10px; margin: 0; }
.wb-spec-dl dt { font-size: 11px; color: var(--fg-text-muted, #85858e); text-transform: uppercase; }
.wb-spec-dl dd { margin: 2px 0 0; font-size: 13px; color: var(--fg-text-secondary, #9999a2); }
.wb-spec-dl ul { margin: 4px 0 0; padding-inline-start: 18px; }
@media (max-width: 960px) {
  .wb-grid { grid-template-columns: 1fr; }
}
</style>
