<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDown, RefreshLeft } from '@element-plus/icons-vue'
import {
  VColorPicker,
  VInputNumber,
  VOption,
  VSegmented,
  VSelect,
  VSlider,
  VSwitch,
} from '@veyra-ui/theme-soft-relief/form-controls'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import { VInput } from '@veyra-ui/theme-soft-relief/input'
import EasingCurveEditor from './EasingCurveEditor.vue'
import { useSiteTheme } from '../../composables/useSiteTheme'
import {
  PARAMETER_GROUP_LABELS,
  PARAMETER_GROUP_ORDER,
  inferParameterGroup,
  isParameterVisible,
  type ParameterGroupId,
  type ParameterSchemaField,
} from '../../data/sharedCapabilities'

const props = withDefaults(defineProps<{
  schema: Record<string, ParameterSchemaField>
  modelValue: Record<string, unknown>
  readonly?: boolean
  compact?: boolean
}>(), {
  readonly: false,
  compact: false,
})

const emit = defineEmits<{
  'update:modelValue': [next: Record<string, unknown>]
}>()

const { locale } = useI18n()
const { siteThemeMode } = useSiteTheme()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (lang.value === 'zh' ? zh : en)

const showAdvanced = ref(false)
const collapsedGroups = reactive<Record<string, boolean>>({
  advanced: true,
})

const groupedEntries = computed(() => {
  const buckets = new Map<ParameterGroupId, Array<[string, ParameterSchemaField]>>()
  for (const groupId of PARAMETER_GROUP_ORDER) buckets.set(groupId, [])

  const sorted = Object.entries(props.schema).sort(([, a], [, b]) => (a.order ?? 999) - (b.order ?? 999))
  for (const [key, field] of sorted) {
    if (!isParameterVisible(field, props.modelValue)) continue
    const groupId = inferParameterGroup(key, field)
    buckets.get(groupId)!.push([key, field])
  }

  return PARAMETER_GROUP_ORDER
    .map(id => ({
      id,
      label: PARAMETER_GROUP_LABELS[id],
      items: buckets.get(id)!,
    }))
    .filter(group => {
      if (group.items.length === 0) return false
      if (group.id === 'advanced' && !showAdvanced.value) return false
      return true
    })
})

const advancedCount = computed(() =>
  Object.entries(props.schema).filter(
    ([key, field]) => isParameterVisible(field, props.modelValue) && inferParameterGroup(key, field) === 'advanced',
  ).length,
)

function isGroupCollapsed(groupId: ParameterGroupId): boolean {
  return Boolean(collapsedGroups[groupId])
}

function toggleGroup(groupId: ParameterGroupId) {
  collapsedGroups[groupId] = !collapsedGroups[groupId]
}

function isFieldModified(key: string, field: ParameterSchemaField): boolean {
  return props.modelValue[key] !== undefined && props.modelValue[key] !== field.default
}

function updateField(key: string, value: unknown) {
  if (props.readonly || value === undefined || value === null) return
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

function resetField(key: string, field: ParameterSchemaField) {
  if (props.readonly) return
  updateField(key, field.default)
}

function resetGroup(items: Array<[string, ParameterSchemaField]>) {
  if (props.readonly) return
  const next = { ...props.modelValue }
  for (const [key, field] of items) next[key] = field.default
  emit('update:modelValue', next)
}

function enumOptions(field: ParameterSchemaField) {
  return (field.enum ?? []).map(value => ({
    value,
    label: field.enumLabels?.[value]?.[lang.value] ?? value,
  }))
}
</script>

<template>
  <div class="schema-form" :class="{ 'is-compact': compact }" role="group" :aria-label="copy('参数检查器', 'Parameter inspector')">
    <section
      v-for="group in groupedEntries"
      :key="group.id"
      class="schema-group"
      :data-param-group="group.id"
    >
      <header class="schema-group-head">
        <button
          type="button"
          class="schema-group-toggle"
          :aria-expanded="!isGroupCollapsed(group.id)"
          @click="toggleGroup(group.id)"
        >
          <VIcon class="schema-chevron" :class="{ 'is-collapsed': isGroupCollapsed(group.id) }" aria-hidden="true"><ArrowDown /></VIcon>
          <span>{{ group.label[lang] }}</span>
          <small>{{ group.items.length }}</small>
        </button>
        <button
          v-if="!readonly && group.items.some(([k, f]) => isFieldModified(k, f))"
          type="button"
          class="schema-group-reset"
          :title="copy('重置此分组', 'Reset group')"
          @click="resetGroup(group.items)"
        >
          <VIcon aria-hidden="true"><RefreshLeft /></VIcon>
        </button>
      </header>

      <div v-show="!isGroupCollapsed(group.id)" class="schema-group-body">
        <div
          v-for="[key, field] in group.items"
          :key="key"
          class="schema-field"
          :class="{ 'is-modified': isFieldModified(key, field) }"
          :data-param-key="key"
        >
          <div class="schema-field-head">
            <label :for="`param-${key}`" class="schema-label">
              <strong>{{ field.label[lang] }}</strong>
            </label>
            <div class="schema-field-meta">
              <span v-if="field.unit" class="schema-unit">{{ field.unit }}</span>
              <button
                v-if="!readonly && isFieldModified(key, field)"
                type="button"
                class="schema-field-reset"
                :aria-label="copy(`重置 ${field.label.zh}`, `Reset ${field.label.en}`)"
                :title="copy('恢复默认', 'Reset to default')"
                @click="resetField(key, field)"
              >
                <VIcon aria-hidden="true"><RefreshLeft /></VIcon>
              </button>
            </div>
          </div>

          <div class="schema-control">
            <template v-if="field.control === 'slider'">
              <VSlider
                :model-value="Number(modelValue[key] ?? field.default)"
                :min="field.min ?? 0"
                :max="field.max ?? 100"
                :step="field.step ?? 1"
                :disabled="readonly"
                :aria-label="field.label[lang]"
                @update:model-value="(val: unknown) => updateField(key, Number(val))"
              />
              <VInputNumber
                :id="`param-${key}`"
                size="small"
                controls-position="right"
                :model-value="Number(modelValue[key] ?? field.default)"
                :min="field.min"
                :max="field.max"
                :step="field.step ?? 1"
                :disabled="readonly"
                @update:model-value="(val: unknown) => updateField(key, Number(val))"
              />
            </template>

            <template v-else-if="field.control === 'number'">
              <VInputNumber
                :id="`param-${key}`"
                size="small"
                :model-value="Number(modelValue[key] ?? field.default)"
                :min="field.min"
                :max="field.max"
                :step="field.step ?? 1"
                :disabled="readonly"
                @update:model-value="(val: unknown) => updateField(key, Number(val))"
              />
            </template>

            <template v-else-if="field.control === 'color'">
              <div class="schema-color-row">
                <VColorPicker
                  :model-value="String(modelValue[key] ?? field.default)"
                  :disabled="readonly"
                  @update:model-value="(val: string | null) => val && updateField(key, val)"
                />
                <VInput
                  :id="`param-${key}`"
                  size="small"
                  :model-value="String(modelValue[key] ?? field.default)"
                  :disabled="readonly"
                  @update:model-value="(val: string) => updateField(key, val)"
                />
              </div>
            </template>

            <template v-else-if="field.control === 'segmented'">
              <VSegmented
                :model-value="String(modelValue[key] ?? field.default)"
                :options="enumOptions(field)"
                :disabled="readonly"
                @update:model-value="(val: unknown) => updateField(key, String(val))"
              />
            </template>

            <template v-else-if="field.control === 'select'">
              <VSelect
                :id="`param-${key}`"
                size="small"
                :popper-class="siteThemeMode === 'dark' ? 'mg-popper mg-popper--dark' : 'mg-popper'"
                :model-value="String(modelValue[key] ?? field.default)"
                :disabled="readonly"
                @update:model-value="(val: unknown) => updateField(key, String(val))"
              >
                <VOption
                  v-for="opt in enumOptions(field)"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </VSelect>
            </template>

            <template v-else-if="field.control === 'switch'">
              <VSwitch
                :id="`param-${key}`"
                :model-value="Boolean(modelValue[key] ?? field.default)"
                :disabled="readonly"
                @update:model-value="(val: unknown) => updateField(key, Boolean(val))"
              />
            </template>

            <template v-else-if="field.control === 'easing'">
              <EasingCurveEditor
                :model-value="String(modelValue[key] ?? field.default)"
                :disabled="readonly"
                @update:model-value="(val: string) => updateField(key, val)"
              />
            </template>

            <template v-else>
              <VInput
                :id="`param-${key}`"
                size="small"
                :model-value="String(modelValue[key] ?? field.default)"
                :disabled="readonly"
                @update:model-value="(val: string) => updateField(key, val)"
              />
            </template>
          </div>

          <p class="schema-desc">{{ field.description[lang] }}</p>
          <small v-if="field.constraint" class="schema-constraint">{{ field.constraint }}</small>
        </div>
      </div>
    </section>

    <button
      v-if="advancedCount > 0"
      type="button"
      class="schema-adv-toggle"
      data-param-advanced-toggle
      :aria-pressed="showAdvanced"
      @click="showAdvanced = !showAdvanced; if (showAdvanced) collapsedGroups.advanced = false"
    >
      <span>{{ showAdvanced ? copy('隐藏高级设置', 'Hide advanced') : copy(`显示高级设置 (${advancedCount})`, `Show advanced (${advancedCount})`) }}</span>
    </button>

    <slot name="custom" />
  </div>
</template>

<style scoped>
.schema-form {
  display: grid;
  gap: 10px;
}
.schema-group {
  border: 1px solid var(--line, var(--site-border, rgba(70, 58, 45, 0.15)));
  border-radius: 14px;
  background: color-mix(in srgb, var(--fg, var(--site-fg, #3a3531)) 3%, transparent);
  overflow: hidden;
}
.schema-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 11px;
  background: color-mix(in srgb, var(--fg, var(--site-fg, #3a3531)) 4%, transparent);
}
.schema-group-toggle {
  flex: 1;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  color: var(--fg, var(--site-fg, #3a3531));
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  text-align: start;
}
.schema-group-toggle small {
  font-size: 11px;
  font-weight: 500;
  color: var(--muted, var(--site-muted, #675e56));
}
.schema-chevron {
  transition: transform 140ms ease;
  font-size: 12px;
  color: var(--muted, var(--site-muted, #675e56));
}
.schema-chevron.is-collapsed {
  transform: rotate(-90deg);
}
.schema-group-reset,
.schema-field-reset {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted, var(--site-muted, #675e56));
  cursor: pointer;
}
.schema-group-reset:hover,
.schema-field-reset:hover {
  color: var(--accent, var(--site-accent, #9a5a00));
  border-color: var(--line, var(--site-border, rgba(70, 58, 45, 0.2)));
}
.schema-group-body {
  display: grid;
  gap: 10px;
  padding: 10px 12px 12px;
  border-top: 1px solid var(--line, var(--site-border, rgba(70, 58, 45, 0.12)));
}
.schema-field {
  display: grid;
  gap: 5px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line, var(--site-border, rgba(70, 58, 45, 0.12)));
}
.schema-field:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}
.schema-field.is-modified .schema-label strong {
  color: var(--accent, var(--site-accent, #9a5a00));
}
.schema-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.schema-label {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-size: 12.5px;
  color: var(--fg, var(--site-fg, #3a3531));
}
.schema-field-meta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.schema-unit {
  font-size: 11px;
  color: var(--muted, var(--site-muted, #675e56));
  font-family: var(--mono, 'DM Mono', monospace);
}
.schema-control {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
}
.schema-control :deep(.el-input-number--small) {
  width: 84px;
}
.schema-control :deep(.el-select),
.schema-control :deep(.el-segmented) {
  grid-column: 1 / -1;
}
.schema-color-row {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 8px;
}
.schema-desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--muted, var(--site-muted, #675e56));
}
.schema-constraint {
  font-size: 11px;
  color: var(--accent, var(--site-accent, #9a5a00));
}
.schema-adv-toggle {
  justify-self: start;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px dashed var(--line-strong, var(--site-border-strong, rgba(70, 58, 45, 0.3)));
  background: transparent;
  color: var(--muted, var(--site-muted, #675e56));
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.schema-adv-toggle:hover,
.schema-adv-toggle[aria-pressed="true"] {
  color: var(--fg, var(--site-fg, #3a3531));
  border-color: var(--accent, var(--site-accent, #9a5a00));
}
</style>
