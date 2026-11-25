<template>
  <MaterialShowcaseContainer :id="`component-${id}`" class="sample-panel component-anchor">
    <template #heading><h3 class="sample-title">{{ title }}</h3></template>
    <MaterialShowcaseContainer v-if="$slots.comparison" as="section" data-spec-group="element-plus">
      <template #heading><h4 class="sample-subtitle">Element Plus</h4></template>
      <slot name="comparison" />
      <template #spec>
        <InlineCodeText v-if="usage" :text="usage" />
        <FlatGlassComponentSpec :id="id" :example="code" />
      </template>
    </MaterialShowcaseContainer>
    <MaterialShowcaseContainer v-if="availablePreviews.length" as="section" :data-spec-group="appearance">
      <div class="kit-appearance">
        <h4 v-if="id === 'button'" class="sample-subtitle">Native CSS</h4>
        <ElSegmented
          v-if="appearanceOptions.length > 1"
          v-model="appearance"
          :aria-label="locale === 'zh-CN' ? '材质外观' : 'Material appearance'"
          :options="appearanceOptions"
        />
      </div>
      <slot :appearance-class="appearanceClass" />
      <template #spec>
        <template v-if="id === 'button'">
          <p>{{ appearance === 'solid'
            ? (locale === 'zh-CN' ? 'Solid 按钮用于常规操作与按钮组。' : 'Use the solid button for routine actions and button groups.')
            : (locale === 'zh-CN' ? '完整玻璃按钮用于独立操作。' : 'Use the full glass button for standalone actions.') }}</p>
          <code>.fg-button.{{ appearanceClass }}</code>
          <p>{{ locale === 'zh-CN' ? '示例使用 .fg-control--compact 与胶囊圆角。' : 'This preview uses .fg-control--compact and the pill radius.' }}</p>
          <ShowcaseReferences :foundations="['spacing', 'radius']" :materials="['surface']" />
        </template>
        <template v-else>
          <InlineCodeText v-if="usage" :text="usage" />
          <FlatGlassComponentSpec :id="id" :example="activeCode" :appearance-mode="appearance" />
        </template>
      </template>
    </MaterialShowcaseContainer>
    <slot v-else :appearance-class="appearanceClass" />
    <template v-if="!availablePreviews.length" #spec>
      <InlineCodeText v-if="usage" :text="usage" />
      <p v-if="note" class="sample-note">{{ note }}</p>
      <FlatGlassComponentSpec :id="id" :example="code" />
    </template>
    <template v-if="code" #code>
      <CodeBlock :title="codeTitle" :code="activeCode" :tabs="codeTabs" />
    </template>
    <template v-if="$slots.native" #usage>
      <p>{{ t('code.native') }}</p>
      <slot name="native" />
    </template>
  </MaterialShowcaseContainer>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import CodeBlock from './CodeBlock.vue'
import FlatGlassComponentSpec from './FlatGlassComponentSpec.vue'
import InlineCodeText from './InlineCodeText.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import ShowcaseReferences from './ShowcaseReferences.vue'
import { appearanceLabel, componentAppearance } from '../data/componentAppearances'

const props = defineProps<{
  id: string
  title: string
  codeTitle: string
  code: string
  nativeCode?: string
  usage?: string
  note?: string
}>()

const { t, locale } = useI18n()
const matrixEntry = computed(() => componentAppearance(props.id))
const appearanceDecision = computed(() => matrixEntry.value?.native ?? matrixEntry.value)
const availablePreviews = computed(() => (appearanceDecision.value?.appearances ?? []).filter(variant =>
  appearanceDecision.value?.classification !== 'partial' && variant.previewClass !== undefined
    && variant.implementationStatus === 'implemented' && variant.validationStatus === 'browser-verified',
))
const appearance = ref(availablePreviews.value.find(variant => variant.id === appearanceDecision.value?.defaultAppearance)?.id
  ?? availablePreviews.value[0]?.id ?? '')
const appearanceOptions = computed(() => availablePreviews.value.map(({ id }) => ({
  value: id,
  label: appearanceLabel(id),
})))
const appearanceClass = computed(() => availablePreviews.value.find(variant => variant.id === appearance.value)?.previewClass ?? '')
const activeCode = computed(() => props.id === 'card' && appearance.value === 'solid'
  ? props.code.replace('<el-card>', '<el-card class="' + appearanceClass.value + '">')
  : props.code)
const codeTabs = computed(() => props.nativeCode && props.nativeCode !== props.code
  ? [{ label: props.codeTitle, code: activeCode.value }, { label: t('code.native'), code: props.nativeCode }]
  : [])
</script>

<style scoped>
.sample-panel {
  padding: var(--fg-space-5) 0;
  border: 0;
  border-bottom: 1px solid var(--fg-divider);
  border-radius: 0;
  background: none;
}
.kit-appearance { display: flex; align-items: center; gap: var(--fg-space-2); flex-wrap: wrap; margin-block: var(--fg-space-3); }
.sample-subtitle { margin: 0; font-size: var(--uds-type-small-size); color: var(--fg-text-secondary); }
.sample-title { margin: 0 0 var(--fg-space-3); font-size: 16px; }
.sample-panel :deep(.sample-stage) { min-height: 64px; }
.sample-panel :deep(.sample-usage), .sample-note { margin: 0; padding: 0; border: 0; }
.sample-panel :deep(.sample-usage code) { color: var(--fg-text-primary); }
</style>
