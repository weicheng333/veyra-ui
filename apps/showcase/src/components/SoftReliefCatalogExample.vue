<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { VButton } from '@veyra-ui/theme-soft-relief/button'
import { VDrawer } from '@veyra-ui/theme-soft-relief/drawer'
import CodeBlock from './CodeBlock.vue'
import ShowcaseExample from './ShowcaseExample.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'

const DataDisplayPreview = defineAsyncComponent(() => import('./DataDisplayPreview.vue'))
const ElementPlusCatalogPreview = defineAsyncComponent(() => import('./ElementPlusCatalogPreview.vue'))
import { elementPlusCatalog, elementPlusCatalogIds } from '../data/elementPlusCatalog'
import { sampleById } from '../data/componentSamples'
import type { ThemeManifestAsset } from '../data/themeTaxonomy'

const props = defineProps<{ asset: ThemeManifestAsset; mode: 'light' | 'dark' }>()
const { locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en
const id = computed(() => props.asset.catalogEntryId ?? '')
const opened = ref(false)
const preservePreview = computed(() => props.asset.anchorId === 'components-theme-switch')
const source = computed(() => {
  const code = id.value === 'drawer'
    ? '<v-button @click="open = true">Open settings</v-button>\n<v-drawer v-model="open" title="Settings">Device settings</v-drawer>\n\n<script setup>\nimport { ref } from "vue"\nimport { VButton, VDrawer } from "@veyra-ui/theme-soft-relief"\nconst open = ref(false)\n<\/script>'
    : (elementPlusCatalog.find(item => item.id === id.value)?.code ?? sampleById(id.value)?.epCode ?? '')
        .replaceAll('@veyra-ui/theme-flat-glass', '@veyra-ui/theme-soft-relief')
  return code
    .replaceAll(' popper-class="fg-ep-popper"', '')
    .replaceAll(' tooltip-class="fg-ep-popper"', '')
})
</script>

<template>
  <MaterialShowcaseContainer :id="asset.anchorId" :data-asset-id="asset.id">
    <template #heading><h4>{{ copy(asset.name.zh, asset.name.en) }}</h4></template>
    <ShowcaseExample :title="copy('基础用法', 'Basic usage')">
      <div class="relief-preview" :class="{ 'relief-preview--polished': !preservePreview }">
        <template v-if="id === 'drawer'">
          <VButton @click="opened = true">{{ copy('打开设置', 'Open settings') }}</VButton>
          <VDrawer v-model="opened" :title="copy('设备设置', 'Device settings')">{{ copy('在此管理设备设置。', 'Manage device settings here.') }}</VDrawer>
        </template>
        <ElementPlusCatalogPreview v-else-if="elementPlusCatalogIds.has(id)" :id="id" :soft-relief-mode="mode" />
        <DataDisplayPreview v-else :id="id" :soft-relief-mode="mode" />
      </div>
      <template #source><CodeBlock :code="source" /></template>
    </ShowcaseExample>
  </MaterialShowcaseContainer>
</template>

<style scoped>
.relief-preview :deep(.fg-surface) { background: var(--lk-panel); color: var(--fg); border-color: var(--line); }
.relief-preview--polished { box-sizing: border-box; padding: 20px 24px 24px; }
.relief-preview { width: min(100%, 44rem); min-width: 0; }
</style>
