<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ParameterSchemaField } from '../../data/sharedCapabilities'

const props = defineProps<{
  schema: Record<string, ParameterSchemaField>
  modelValue: Record<string, unknown>
  readonly?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [next: Record<string, unknown>]
}>()

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const entries = computed(() => Object.entries(props.schema))

function updateField(key: string, value: unknown) {
  if (props.readonly || value === undefined || value === null) return
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

function enumOptions(field: ParameterSchemaField) {
  return (field.enum ?? []).map(value => ({
    value,
    label: field.enumLabels?.[value]?.[lang.value] ?? value,
  }))
}
</script>

<template>
  <div class="schema-form" role="group" :aria-label="lang === 'zh' ? '参数配置面板' : 'Parameter controls'">
    <div v-for="[key, field] in entries" :key="key" class="schema-field" :data-param-key="key">
      <div class="schema-field-head">
        <label :for="`param-${key}`" class="schema-label">
          <strong>{{ field.label[lang] }}</strong>
          <code>{{ key }}</code>
        </label>
        <span v-if="field.unit" class="schema-unit">{{ field.unit }}</span>
      </div>

      <div class="schema-control">
        <template v-if="field.control === 'slider'">
          <ElSlider
            :model-value="Number(modelValue[key] ?? field.default)"
            :min="field.min ?? 0"
            :max="field.max ?? 100"
            :step="field.step ?? 1"
            :disabled="readonly"
            :aria-label="field.label[lang]"
            @update:model-value="(val: unknown) => updateField(key, Number(val))"
          />
          <ElInputNumber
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
          <ElInputNumber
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
            <ElColorPicker
              :model-value="String(modelValue[key] ?? field.default)"
              :disabled="readonly"
              @update:model-value="(val: string | null) => val && updateField(key, val)"
            />
            <ElInput
              :id="`param-${key}`"
              size="small"
              :model-value="String(modelValue[key] ?? field.default)"
              :disabled="readonly"
              @update:model-value="(val: string) => updateField(key, val)"
            />
          </div>
        </template>

        <template v-else-if="field.control === 'segmented'">
          <ElSegmented
            :model-value="String(modelValue[key] ?? field.default)"
            :options="enumOptions(field)"
            :disabled="readonly"
            @update:model-value="(val: unknown) => updateField(key, String(val))"
          />
        </template>

        <template v-else-if="field.control === 'select'">
          <ElSelect
            :id="`param-${key}`"
            size="small"
            popper-class="fg-ep-popper"
            :model-value="String(modelValue[key] ?? field.default)"
            :disabled="readonly"
            @update:model-value="(val: unknown) => updateField(key, String(val))"
          >
            <ElOption
              v-for="opt in enumOptions(field)"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </ElSelect>
        </template>

        <template v-else-if="field.control === 'switch'">
          <ElSwitch
            :id="`param-${key}`"
            :model-value="Boolean(modelValue[key] ?? field.default)"
            :disabled="readonly"
            @update:model-value="(val: unknown) => updateField(key, Boolean(val))"
          />
        </template>

        <template v-else>
          <ElInput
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

    <slot name="custom" />
  </div>
</template>

<style scoped>
.schema-form {
  display: grid;
  gap: 14px;
}
.schema-field {
  display: grid;
  gap: 6px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.08));
}
.schema-field:last-child {
  padding-bottom: 0;
  border-bottom: 0;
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
  gap: 8px;
  font-size: 13px;
  color: var(--fg-text-primary, #e7e7e9);
}
.schema-label code {
  font-size: 11px;
  color: var(--fg-text-muted, #85858e);
}
.schema-unit {
  font-size: 11px;
  color: var(--fg-text-secondary, #9999a2);
  font-family: 'DM Mono', monospace;
}
.schema-control {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
}
.schema-control :deep(.el-input-number--small) {
  width: 96px;
}
.schema-control :deep(.el-select),
.schema-control :deep(.el-segmented) {
  grid-column: 1 / -1;
}
.schema-color-row {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 10px;
}
.schema-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--fg-text-secondary, #9999a2);
}
.schema-constraint {
  font-size: 11px;
  color: var(--fg-accent-light-5, #fab18a);
}
</style>
