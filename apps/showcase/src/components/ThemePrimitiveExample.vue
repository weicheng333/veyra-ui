<script setup lang="ts">
import { computed } from 'vue'
import { ElIcon } from 'element-plus/es/components/icon/index.mjs'
import { VIcon as FlatGlassIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VIcon as SoftReliefIcon } from '@veyra-ui/theme-soft-relief/icon'
import { Check, Search, Setting } from '@element-plus/icons-vue'
import CodeBlock from './CodeBlock.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import type { ThemeManifestAsset } from '../data/themeTaxonomy'

const props = defineProps<{
  asset: ThemeManifestAsset
  kind: string
  soft: boolean
  english: boolean
  themeId?: string
  tokenMap?: { line: string; accent: string; text: string; muted: string; surface: string }
}>()
const activeThemePkg = computed(() => props.themeId || (props.soft ? 'soft-relief' : 'flat-glass'))
const iconTag = computed(() => {
  if (props.themeId && props.themeId !== 'soft-relief' && props.themeId !== 'flat-glass') return ElIcon
  return props.soft ? SoftReliefIcon : FlatGlassIcon
})
const tokens = computed(() => props.tokenMap ?? (props.soft
  ? { line: '--line', accent: '--accent', text: '--fg', muted: '--muted', surface: '--soft' }
  : { line: '--fg-border-strong', accent: '--fg-accent-primary', text: '--fg-text-primary', muted: '--fg-text-secondary', surface: '--fg-surface-base' }))
const copy = (zh: string, en: string) => props.english ? en : zh
const color = (name: keyof typeof tokens.value) => `var(${tokens.value[name]})`
const borderSamples = computed(() => [
  { label: copy('标准边框', 'Standard border'), token: tokens.value.line },
  { label: copy('强调边框', 'Accent border'), token: tokens.value.accent },
])
const iconSamples = computed(() => [
  { icon: Search, name: 'Search' },
  { icon: Check, name: 'Check' },
  { icon: Setting, name: 'Setting' },
])
const demoTitle = computed(() => ({
  border: copy('边框对照', 'Border comparison'),
  icon: copy('线性图标', 'Outline icons'),
  color: copy('主题色值', 'Theme colors'),
}[props.kind] ?? copy('文字层级', 'Text hierarchy')))
const source = computed(() => {
  switch (props.kind) {
    case 'border': return [
      '<div class="border-comparison">',
      ...borderSamples.value.flatMap(({ label, token }) => [
        '  <div class="border-example">',
        '    <span class="border-sample"',
        `      style="--sample-color: var(${token})"`,
        '      aria-hidden="true"></span>',
        '    <div>',
        `      <strong>${label}</strong>`,
        `      <code>${token}</code>`,
        '    </div>',
        '  </div>',
      ]),
      '</div>',
      '',
      '<style>',
      '.border-comparison {',
      '  display: grid;',
      '  grid-template-columns:',
      '    repeat(auto-fit, minmax(min(100%, 17rem), 1fr));',
      '  gap: 16px;',
      '}',
      '.border-example {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  gap: 12px;',
      '}',
      '.border-example code {',
      '  display: block;',
      '  overflow-wrap: anywhere;',
      '}',
      '.border-sample {',
      '  box-sizing: border-box;',
      '  inline-size: 64px;',
      '  block-size: 44px;',
      '  border: 1px solid var(--sample-color);',
      '  border-radius: 8px;',
      '}',
      '</style>',
    ].join('\n')
    case 'color': return Object.keys(tokens.value).map(k => `<span style="color: var(${tokens.value[k as keyof typeof tokens.value]})">${k}</span>`).join('\n')
    case 'icon': return `<script setup>
import { VIcon } from '@veyra-ui/theme-${activeThemePkg.value}'
import { Search, Check, Setting } from '@element-plus/icons-vue'
<\/script>

<template>
  <div class="icon-samples">
    <figure v-for="item in [
      { icon: Search, name: 'Search' },
      { icon: Check, name: 'Check' },
      { icon: Setting, name: 'Setting' },
    ]" :key="item.name">
      <VIcon :size="24" style="color: ${color('accent')}">
        <component :is="item.icon" />
      </VIcon>
      <figcaption>{{ item.name }}</figcaption>
    </figure>
  </div>
</template>

<style>
.icon-samples {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}
.icon-samples figure {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 12px;
  margin: 0;
  min-width: 64px;
}
.icon-samples figcaption {
  font: 12px/1.5 monospace;
}
</style>`
    default: return `<strong style="font-size: var(--uds-type-title-size, 24px)">Title</strong>\n<p style="color: ${color('text')}">Body</p>\n<small style="color: ${color('muted')}">Secondary</small>`
  }
})
</script>

<template>
  <MaterialShowcaseContainer :id="asset.anchorId" :data-asset-id="asset.id"
    :detail-asset="asset"
    :demo-title="demoTitle">
    <template #heading><h3>{{ english ? asset.name.en : asset.name.zh }}</h3></template>
    <div v-if="kind === 'border'" class="primitive-border-grid">
      <div v-for="{ label, token } in borderSamples" :key="token" class="primitive-border-example">
        <span class="primitive-border" :style="{ '--sample-color': `var(${token})` }" aria-hidden="true" />
        <div class="primitive-border-label">
          <strong>{{ label }}</strong>
          <code>{{ token }}</code>
        </div>
      </div>
    </div>
    <div v-else-if="kind === 'color'" class="primitive-row">
      <span v-for="token in tokens" :key="token" class="primitive-swatch">
        <span class="primitive-color-chip" :style="{ background: `var(${token})`, borderColor: color('line') }" aria-hidden="true" /><code>{{ token }}</code>
      </span>
    </div>
    <div v-else-if="kind === 'icon'" class="primitive-icons">
      <figure v-for="item in iconSamples" :key="item.name" class="primitive-icon-sample">
        <component :is="iconTag" :size="24" :style="{ color: color('accent') }" aria-hidden="true">
          <component :is="item.icon" />
        </component>
        <figcaption>{{ item.name }}</figcaption>
      </figure>
    </div>
    <div v-else class="primitive-type">
      <strong :style="{ color: color('text') }">{{ copy('标题文本', 'Title text') }}</strong>
      <p :style="{ color: color('text') }">{{ copy('正文文本', 'Body text') }}</p>
      <small :style="{ color: color('muted') }">{{ copy('辅助文本', 'Secondary text') }}</small>
    </div>
    <template #code><CodeBlock :code="source" /></template>
  </MaterialShowcaseContainer>
</template>

<style scoped>
.primitive-row { display: flex; flex-wrap: wrap; gap: 20px; padding: 20px 24px; }
.primitive-border-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 16px;
  padding: 8px 16px 16px;
}
.primitive-border-example { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-inline-size: 0; }
.primitive-border-label { min-inline-size: 0; }
.primitive-border-label code { display: block; overflow-wrap: anywhere; color: v-bind("color('muted')"); }
.primitive-border {
  box-sizing: border-box;
  inline-size: 64px;
  block-size: 44px;
  border: 1px solid var(--sample-color);
  border-radius: 8px;
}
.primitive-swatch { display: grid; gap: 6px; justify-items: start; }
.primitive-swatch .primitive-color-chip { display: block; width: 40px; height: 32px; border: 1px solid; border-radius: 6px; }
.primitive-type { display: grid; gap: 8px; padding: 20px 24px; }
.primitive-type strong { font-size: var(--uds-type-title-size, 24px); }
.primitive-type p { margin: 0; }
.primitive-icons { display: flex; flex-wrap: wrap; gap: 24px; padding: 24px; }
.primitive-icon-sample { display: grid; justify-items: center; align-content: start; gap: 12px; min-inline-size: 64px; margin: 0; }
.primitive-icon-sample figcaption { font: 12px/1.5 'DM Mono', monospace; color: v-bind("color('muted')"); }
</style>
