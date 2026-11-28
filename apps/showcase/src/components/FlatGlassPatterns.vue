<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import CodeBlock from './CodeBlock.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import GlassObjectsShowcase from './GlassObjectsShowcase.vue'
import DeviceFilterShowcase from './DeviceFilterShowcase.vue'
import DeviceNavigationShowcase from './DeviceNavigationShowcase.vue'
import glassSource from './GlassObjectsShowcase.vue?raw'
import filterSource from './DeviceFilterShowcase.vue?raw'
import navigationSource from './DeviceNavigationShowcase.vue?raw'
import elementsSource from './ElementsShowcase.vue?raw'
import segmentedSource from './NavSegmented.vue?raw'
import ScanShowcase from './ScanShowcase.vue'
import VisaCardShowcase from './VisaCardShowcase.vue'
import scanSource from './ScanShowcase.vue?raw'
import visaSource from './VisaCardShowcase.vue?raw'
import ShowcaseReferences from './ShowcaseReferences.vue'
import ownership from '../data/flatGlassOwnership.json'
import { sampleById } from '../data/componentSamples'

const { locale } = useI18n()
const copy = (cn: string, en: string) => locale.value === 'zh-CN' ? cn : en
</script>

<template>
  <section class="kit-patterns" aria-labelledby="patterns-title">
    <h2 id="patterns-title">{{ copy('布局与区块', 'Layouts & Blocks') }}</h2>
    <p>{{ copy('多组件空间组织与页面区域组合。引用已有基础规范、视觉材质、交互动效和标准组件，不重复定义底层规则。', 'Multi-component spatial compositions and regional blocks referencing existing foundations, materials, interaction capabilities and components.') }}</p>

    <h3>{{ copy('空间与功能区块', 'Spatial & Functional Blocks') }}</h3>
    <MaterialShowcaseContainer id="component-nested-surfaces" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h4>{{ copy('独立玻璃物件与嵌套表面', 'Glass objects and nested surfaces') }}</h4>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('空间布局', 'Spatial Layout') }}</span>
            <span class="fg-tag">{{ copy('标准适配', 'Adapted') }}</span>
            <span class="fg-tag">{{ copy('主题专属', 'Theme-specific') }}</span>
          </div>
        </div>
      </template>
      <GlassObjectsShowcase />
      <template #code><CodeBlock title="GlassObjectsShowcase.vue" :code="glassSource" /></template>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer id="component-device-filter" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h4>{{ copy('设备筛选面板', 'Device filter panel') }}</h4>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('表单区块', 'Form Block') }}</span>
            <span class="fg-tag">{{ copy('标准适配', 'Adapted') }}</span>
            <span class="fg-tag">{{ copy('主题专属', 'Theme-specific') }}</span>
          </div>
        </div>
      </template>
      <DeviceFilterShowcase />
      <template #spec>
        <p>Input · Select / Popper · Radio · Button · Alert</p>
        <ShowcaseReferences v-bind="ownership.layoutsBlocks['device-filter']" />
      </template>
      <template #code><CodeBlock title="DeviceFilterShowcase.vue" :code="filterSource" /></template>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer id="component-elements" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h4>{{ copy('状态与导航区块', 'Status and navigation elements') }}</h4>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('导航区块', 'Navigation Block') }}</span>
            <span class="fg-tag">{{ copy('标准适配', 'Adapted') }}</span>
            <span class="fg-tag">{{ copy('主题专属', 'Theme-specific') }}</span>
          </div>
        </div>
      </template>
      <DeviceNavigationShowcase />
      <template #code>
        <CodeBlock :tabs="[
          { label: 'DeviceNavigationShowcase.vue', code: navigationSource },
          { label: 'ElementsShowcase.vue', code: elementsSource },
          { label: 'NavSegmented.vue', code: segmentedSource },
          { label: copy('状态元素快速用法', 'Status elements quick start'), code: sampleById('elements')?.nativeCode ?? '' },
        ]" />
      </template>
    </MaterialShowcaseContainer>

    <h3>{{ copy('业务区块', 'Business Blocks') }}</h3>
    <MaterialShowcaseContainer id="component-device-status" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h4>{{ copy('设备在线状态', 'Device status') }}</h4>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('业务区块', 'Business Block') }}</span>
            <span class="fg-tag">{{ copy('原始复现', 'Reconstructed') }}</span>
            <span class="fg-tag">{{ copy('主题专属', 'Theme-specific') }}</span>
          </div>
        </div>
      </template>
      <ScanShowcase />
      <template #spec>
        <p>{{ copy('业务示例区块。设备名称和状态为演示数据，组合引用 V5 Glass 与纵向扫描光。', 'Business showcase block using sample device data combining V5 Glass with vertical Scan Light.') }}</p>
        <ShowcaseReferences v-bind="ownership.layoutsBlocks['device-status']" />
      </template>
      <template #code><CodeBlock title="ScanShowcase.vue" :code="scanSource" /></template>
    </MaterialShowcaseContainer>

    <MaterialShowcaseContainer id="component-payment-card" class="component-anchor">
      <template #heading>
        <div class="kit-item-head">
          <h4>{{ copy('信用卡材质组合', 'Payment card materials') }}</h4>
          <div class="kit-provenance">
            <span class="fg-tag">{{ copy('业务区块', 'Business Block') }}</span>
            <span class="fg-tag">{{ copy('原始复现', 'Reconstructed') }}</span>
            <span class="fg-tag">{{ copy('主题专属', 'Theme-specific') }}</span>
          </div>
        </div>
      </template>
      <VisaCardShowcase />
      <template #spec>
        <p>{{ copy('业务示例区块。卡号、持卡人和标记仅用于验证玻璃、物理金属高光与横向扫描光组合。', 'Business showcase block verifying V5 Glass, physical metallic highlight and horizontal Scan Light together.') }}</p>
        <ShowcaseReferences v-bind="ownership.layoutsBlocks['payment-card']" />
      </template>
      <template #code><CodeBlock title="VisaCardShowcase.vue" :code="visaSource" /></template>
    </MaterialShowcaseContainer>
  </section>
</template>

<style scoped>
.kit-patterns > .material-showcase { padding: var(--fg-space-6) 0; border-block-start: 1px solid var(--fg-divider); }
.kit-patterns h3 { margin: var(--fg-space-5) 0 var(--fg-space-2); font-size: 15px; color: var(--fg-text-secondary); }
.kit-patterns h4 { margin: 0; }
.kit-patterns p { color: var(--fg-text-secondary); }
.kit-item-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fg-space-2); margin-bottom: var(--fg-space-2); }
.kit-provenance { display: flex; flex-wrap: wrap; gap: var(--fg-space-1); }
</style>
