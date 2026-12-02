<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { TopRight } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass'
import catalog from '../data/flatGlassShowcase.json'
import { getSubcategoryLabel } from '../data/themeTaxonomy'
import { appearanceLabel, componentAppearance } from '../data/componentAppearances'
import ShowcaseReferences from './ShowcaseReferences.vue'
import coverage from '../../../../packages/theme-flat-glass/components/coverage.json'

interface ComponentSpec {
  status?: string
  summary?: string
  content?: string[]
  materialTier?: string
  anatomy?: { part: string; description: string }[]
  variants?: { id: string; label: string; description: string }[]
  sizes?: { id: string; label: string }[]
  states?: string[] | Record<string, { description: string }>
  tokens?: string[] | Record<string, string>
  rules?: string[]
  paletteScopeWarning?: string
}
const files = import.meta.glob<ComponentSpec>('../../../../packages/theme-flat-glass/components/specs/*.json', { eager: true, import: 'default' })
const props = defineProps<{ id: string; example: string; appearanceMode?: string }>()
const { locale } = useI18n()
const copy = (cn: string, en: string) => locale.value === 'zh-CN' ? cn : en
const entry = computed(() => catalog.find(item => item.id === props.id))
const adapter = computed(() => coverage.showcase.entries.find(item => item.id === props.id))
const spec = computed(() => props.id === 'button' || entry.value?.foundationDependency
  ? undefined
  : Object.entries(files).find(([path]) => path.endsWith('/' + props.id + '.json'))?.[1])
const foundationDependencies = computed(() => {
  if (entry.value?.foundationDependency) return [entry.value.foundationDependency]
  return api.value.sizes.length || spec.value?.sizes?.length ? ['colors', 'typography', 'spacing'] : ['colors', 'typography']
})
const appearance = computed(() => componentAppearance(props.id))
const activeAppearance = computed(() => appearance.value?.appearances.find(variant => variant.id === props.appearanceMode))
const appearanceTypes: Record<string, [string, string]> = {
  multi: ['多材质', 'Multi Appearance'],
  single: ['单材质', 'Single Appearance'],
  partial: ['局部材质', 'Partial Appearance'],
  'not-applicable': ['不适用材质', 'Not Applicable'],
}
const validationLabels: Record<string, [string, string]> = {
  'browser-verified': ['已通过浏览器验证', 'Browser verified'],
  'static-verified': ['已核对实现，逐项浏览器验收待补', 'Implementation mapped'],
  pending: ['待实现或验证', 'Implementation or validation pending'],
}
const localized = (pair?: string[]) => pair?.[locale.value === 'zh-CN' ? 0 : 1] ?? ''
const api = computed(() => {
  const tags = new Set<string>()
  const bindings = new Set<string>()
  const types = new Set<string>()
  const sizes = new Set<string>()
  const states = new Set<string>()
  for (const [, tag, attrs] of props.example.matchAll(/<(el-[\w-]+)\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>/gi)) {
    if (!tag || attrs === undefined) continue
    tags.add(tag)
    for (const [, attribute, doubleQuoted, singleQuoted] of attrs.matchAll(/\s+([:@#]?[a-z][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/gi)) {
      if (!attribute || ['id', 'class', 'style', 'v-for', 'v-if', ':key'].includes(attribute)) continue
      bindings.add(attribute)
      const value = doubleQuoted ?? singleQuoted
      if (attribute === 'type' && value) types.add(value)
      if (attribute === 'size' && value) sizes.add(value)
      if (['disabled', 'loading', 'truncated'].includes(attribute)) states.add(attribute)
    }
  }
  const slots = [...props.example.matchAll(/<template\s+#([\w-]+)/g)].map(([, name]) => '#' + name)
  return { tags: [...tags], bindings: [...new Set([...bindings, ...slots])], types: [...types], sizes: [...sizes], states: [...states] }
})
const tokens = computed(() => {
  if (activeAppearance.value?.tokens?.length) return activeAppearance.value.tokens
  return Array.isArray(spec.value?.tokens) ? spec.value.tokens : Object.values(spec.value?.tokens ?? {})
})
const states = computed(() => {
  const data = spec.value?.states
  if (props.id === 'card') return []
  return Array.isArray(data) ? data.map(name => [name, '']) : Object.entries(data ?? {}).map(([name, state]) => [name, state.description])
})
const adapterLabel = computed(() => {
  if (entry.value?.kind === 'reference') return copy('主题基础样张', 'Theme reference sample')
  if (adapter.value?.adapter === 'explicit') return copy('有显式 CSS 适配', 'Explicit CSS selector')
  if (adapter.value?.adapter === 'shared') return copy('复用控件或浮层适配', 'Shared control or overlay adapter')
  if (entry.value?.kind === 'behavior') return copy('行为预览', 'Behavior preview')
  return copy('继承主题变量或共享样式', 'Inherited tokens or shared styles')
})
</script>

<template>
  <div v-if="entry" class="kit-spec">
    <p v-if="spec?.summary">{{ spec.summary }}</p>
    <p v-if="spec?.status === 'draft'">{{ copy('下方组件规格仍为草案。可运行能力以示例和当前 Element Plus 接口为准。', 'The component specification is a draft. The live preview and installed Element Plus API determine current behavior.') }}</p>
    <dl>
      <dt>{{ copy('基础组件', 'Identity & base') }}</dt>
      <dd>Element Plus · {{ entry.name }} · {{ getSubcategoryLabel('components', entry.category, locale) }} <code v-for="tag in api.tags" :key="tag">{{ tag }}</code></dd>
      <dt>{{ copy('接口兼容', 'API compatibility') }}</dt>
      <dd>
        {{ copy('适配层保留 Element Plus 的 Props、事件、插槽和语义。下列为示例使用的绑定。', 'The adapter preserves Element Plus props, events, slots and semantics. These are the bindings used in the example.') }}
        <code v-for="binding in api.bindings" :key="binding">{{ binding }}</code>
      </dd>
      <template v-if="appearance">
        <dt>{{ copy('材质适配', 'Appearance compatibility') }}</dt>
        <dd>
          <strong>{{ localized(appearanceTypes[appearance.classification]) }}</strong>
          <p>{{ localized(appearance.decisionReason) }}</p>
          <template v-if="activeAppearance">
            {{ appearance.baseComponent }} · {{ appearanceLabel(activeAppearance.id) }}
            <code v-if="activeAppearance.previewClass">{{ activeAppearance.previewClass }}</code>
          </template>
          <ul v-if="appearance.appearances.length">
            <li v-for="variant in activeAppearance ? [activeAppearance] : appearance.appearances" :key="variant.id">
              {{ appearanceLabel(variant.id) }} · {{ variant.scopes.join(' / ') }} · {{ localized(validationLabels[variant.validationStatus]) }}
              <ShowcaseReferences v-if="variant.styleMaterials.length" :materials="variant.styleMaterials" />
            </li>
          </ul>
          <template v-if="appearance.classification !== 'not-applicable'">
            <p v-for="(reason, mode) in appearance.unsupportedAppearances" :key="mode">
              {{ copy('不适用', 'Excluded') }} {{ appearanceLabel(mode) }} · {{ localized(reason) }}
            </p>
          </template>
        </dd>
      </template>
      <dt>{{ copy('适配依据', 'Adapter') }}</dt>
      <dd>{{ adapterLabel }}<code v-for="selector in adapter?.selectors" :key="selector">{{ selector }}</code></dd>
      <dt v-if="!spec?.anatomy?.length">{{ copy('结构', 'Anatomy') }}</dt>
      <dd v-if="!spec?.anatomy?.length">{{ spec?.content?.join(' · ') ?? entry.anatomy }}</dd>
      <template v-if="spec">
        <dt v-if="spec.materialTier && !appearanceMode">{{ copy('材质', 'Material') }}</dt><dd v-if="spec.materialTier && !appearanceMode">{{ spec.materialTier }}</dd>
        <dt v-if="spec.anatomy?.length">{{ copy('结构', 'Anatomy') }}</dt>
        <dd v-if="spec.anatomy?.length"><ul><li v-for="part in spec.anatomy" :key="part.part"><strong>{{ part.part }}</strong> · {{ part.description }}</li></ul></dd>
        <dt v-if="spec.variants?.length">{{ appearanceMode ? copy('其他已有配方', 'Existing recipes') : copy('变体', 'Variants') }}</dt>
        <dd v-if="spec.variants?.length"><ul><li v-for="variant in spec.variants" :key="variant.id"><strong>{{ variant.label }}</strong> · {{ variant.description }}</li></ul></dd>
        <dt v-if="spec.sizes?.length && !appearanceMode">{{ copy('规格中的密度', 'Specified density') }}</dt>
        <dd v-if="spec.sizes?.length && !appearanceMode">{{ spec.sizes.map(size => size.label).join(' · ') }}</dd>
        <dt v-if="states.length">{{ copy('规格中的状态', 'Specified states') }}</dt>
        <dd v-if="states.length"><ul><li v-for="[name, description] in states" :key="name"><strong>{{ name }}</strong><template v-if="description"> · {{ description }}</template></li></ul></dd>
        <dt v-if="tokens.length">Tokens</dt><dd v-if="tokens.length"><code v-for="token in tokens" :key="token">{{ token }}</code></dd>
      </template>
      <dt v-if="api.types.length">{{ copy('示例类型', 'Example types') }}</dt><dd v-if="api.types.length">{{ api.types.join(' · ') }}</dd>
      <dt v-if="api.sizes.length">{{ copy('示例尺寸', 'Example sizes') }}</dt><dd v-if="api.sizes.length">{{ api.sizes.join(' · ') }}</dd>
      <dt v-if="api.states.length">{{ copy('示例状态', 'Example states') }}</dt><dd v-if="api.states.length">{{ api.states.join(' · ') }}</dd>
      <dt v-if="!tokens.length && !entry.foundationDependency">{{ copy('继承的变量', 'Shared tokens') }}</dt>
      <dd v-if="!tokens.length && !entry.foundationDependency"><code>--el-text-color-primary</code><code>--el-border-color</code><code>--el-color-primary</code></dd>
      <dt>{{ copy('基础规范', 'Foundation dependencies') }}</dt>
      <dd><ShowcaseReferences :foundations="foundationDependencies" :materials="spec?.materialTier && !appearance?.appearances.length ? ['surface'] : []" /></dd>
    </dl>
    <p v-if="id === 'card'">{{ copy('Card 是静态内容容器。需要操作时，在内容或页脚放置真实按钮或链接。', 'Card is a static container. Use a real button or link in its content or footer for actions.') }}</p>
    <ul v-if="spec?.rules?.length"><li v-for="rule in spec.rules" :key="rule">{{ rule }}</li></ul>
    <p v-if="spec?.paletteScopeWarning">{{ spec.paletteScopeWarning }}</p>
    <a :href="entry.href" target="_blank" rel="noopener noreferrer">Element Plus · {{ entry.name }} <VIcon aria-hidden="true"><TopRight /></VIcon></a>
  </div>
</template>

<style scoped>
.kit-spec { margin-top: var(--fg-space-2); color: var(--fg-text-secondary); }
.kit-spec dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: var(--fg-space-2) var(--fg-space-4); margin: var(--fg-space-3) 0; }
.kit-spec dt { font-weight: 600; color: var(--fg-text-primary); }
.kit-spec dd { margin: 0; }
.kit-spec ul { margin: 0; padding-inline-start: 1em; }
.kit-spec code { display: inline-block; max-width: 100%; margin-inline-end: .6em; overflow-wrap: anywhere; }
</style>
