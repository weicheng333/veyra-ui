<script setup lang="ts">
import { inject, useAttrs, useId, useSlots } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { INLINE_COMPONENT_DETAILS } from '../composables/useTaxonomySelection'
import ShowcaseExample from './ShowcaseExample.vue'
import AssetMetaBadges from './AssetMetaBadges.vue'
import type { ThemeManifestAsset } from '../data/themeTaxonomy'
import MaterialToolbar from './MaterialToolbar.vue'
import MaterialDetailPanel from './MaterialDetailPanel.vue'
import { materialPanels, type MaterialPanel } from './material-panels'

const props = withDefaults(defineProps<{ as?: 'article' | 'section' | 'div' | 'li'; specLabel?: string; controlsInHeading?: boolean; detailAsset?: ThemeManifestAsset; demoTitle?: string; unframed?: boolean; presentation?: 'default' | 'demo' }>(), { as: 'article', presentation: 'default' })
const slots = useSlots()
const inlineDetails = inject(INLINE_COMPONENT_DETAILS, null)
const active = defineModel<MaterialPanel | null>('active', { default: null })
const prefix = 'material-' + useId()
const availablePanels = () => materialPanels.filter(panel => slots[panel] && !(inlineDetails?.value && (panel === 'spec' || panel === 'adapter' || (slots.default && panel === 'code'))))

const attrs = useAttrs()
const route = useRoute()
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en

function toggle(panel: MaterialPanel) {
  active.value = active.value === panel ? null : panel
}

function label(panel: MaterialPanel) {
  if (panel === 'spec') return props.specLabel ?? copy('规范与适配', 'Specifications & adapter')
  if (panel === 'api') return 'API'
  if (panel === 'adapter') return copy('适配', 'Compatibility')
  return copy('示例代码', 'Example code')
}

function sectionId(panel: MaterialPanel) {
  return (typeof attrs.id === 'string' ? attrs.id : prefix) + '--' + panel
}

function sectionLink(panel: MaterialPanel) {
  return {
    path: route.path,
    query: typeof attrs.id === 'string' ? { ...route.query, section: 'components', item: attrs.id } : route.query,
    hash: '#' + sectionId(panel),
  }
}
</script>

<template>
  <component :is="as" class="material-showcase">
    <header v-if="detailAsset" class="component-detail-header">
      <h3>{{ copy(detailAsset.name.zh, detailAsset.name.en) }}</h3>
      <AssetMetaBadges :asset="detailAsset" />
      <nav v-if="inlineDetails && availablePanels().length" class="component-reference-nav component-detail-links"
        :aria-label="copy('跳到组件文档', 'Jump to component documentation')">
        <RouterLink v-for="panel in availablePanels()" :key="panel" :to="sectionLink(panel)"
          :aria-current="route.hash === '#' + sectionId(panel) ? 'location' : undefined">
          {{ copy('跳到 ', 'Jump to ') + label(panel) }}
        </RouterLink>
      </nav>
    </header>
    <div v-else-if="controlsInHeading && !inlineDetails && presentation !== 'demo'" class="material-heading-actions">
      <slot name="heading" />
      <MaterialToolbar v-if="availablePanels().length" :panels="availablePanels()" :spec-label="specLabel"
        :active="active" :prefix="prefix" @toggle="toggle" />
    </div>
    <slot v-else name="heading" />
    <ShowcaseExample v-if="presentation === 'demo'" class="material-preview" :title="demoTitle" :unframed="unframed">
      <slot />
      <template v-if="$slots.spec" #description><slot name="spec" /></template>
      <template v-if="$slots.code" #source><slot name="code" /></template>
    </ShowcaseExample>
    <ShowcaseExample v-else-if="inlineDetails && $slots.code && $slots.default" class="material-preview" :title="demoTitle">
      <slot />
      <template #source><slot name="code" /></template>
    </ShowcaseExample>
    <div v-else-if="$slots.default" class="material-preview"><slot /></div>
    <div v-if="presentation !== 'demo' && inlineDetails && availablePanels().length" class="component-reference">
      <nav v-if="!detailAsset" class="component-reference-nav" :aria-label="copy('组件文档', 'Component documentation')">
        <RouterLink v-for="panel in availablePanels()" :key="panel" :to="sectionLink(panel)"
          :aria-current="route.hash === '#' + sectionId(panel) ? 'location' : undefined">
          {{ label(panel) }}
        </RouterLink>
      </nav>
      <section v-for="panel in availablePanels()" :id="sectionId(panel)" :key="panel"
        class="component-reference-section" :data-material-panel="panel" :aria-labelledby="sectionId(panel) + '-title'">
        <h4 :id="sectionId(panel) + '-title'">{{ label(panel) }}</h4>
        <slot :name="panel" />
      </section>
    </div>
    <div v-if="presentation !== 'demo' && !inlineDetails && availablePanels().length" class="material-controls">
      <MaterialToolbar v-if="!controlsInHeading" :panels="availablePanels()" :spec-label="specLabel" :active="active" :prefix="prefix" @toggle="toggle" />
      <MaterialDetailPanel v-for="panel in availablePanels()" :id="prefix + '-' + panel" :key="panel"
        :panel="panel" :open="active === panel" @close="active = null">
        <slot :name="panel" />
      </MaterialDetailPanel>
    </div>
  </component>
</template>

<style scoped>
.material-showcase, .material-preview { min-width: 0; }
.material-preview:not(.showcase-example--unframed) :deep(> .showcase-example-preview) { padding: 22px 24px; }
.material-heading-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 12px; }
.material-heading-actions > :deep(.material-toolbar) { padding: 0; border: 0; }
.material-heading-actions ~ .material-controls:not(:has(.is-expanded)) { margin: 0; border: 0; }
.material-controls {
  min-width: 0;
  margin-block-start: 12px;
  border: 1px solid var(--line, var(--fg-divider, currentColor));
  border-radius: 12px;
  overflow: hidden;
}
.material-controls > :deep(.material-toolbar) {
  border-block-start: 0;
}
.component-detail-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-block-end: 20px;
}
.component-detail-header h3 {
  flex-basis: 100%;
  margin: 0;
  font-size: var(--uds-type-title-size, 24px);
  line-height: 1.25;
}
.component-detail-links { margin-inline-start: auto; }
.component-reference { margin-block-start: 24px; min-width: 0; }
.component-reference-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  padding-block: 4px;
}
.component-reference-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.component-reference-nav a[aria-current] { font-weight: 700; }
.component-reference-section {
  min-width: 0;
  padding-block: 18px;
  border-block-start: 1px solid var(--line, var(--fg-divider, currentColor));
  scroll-margin-block-start: calc(var(--kit-sticky-top, 90px) + var(--taxonomy-toolbar-height, 0px) + 16px);
}
.component-reference-section h4 { margin: 0 0 12px; }
</style>
