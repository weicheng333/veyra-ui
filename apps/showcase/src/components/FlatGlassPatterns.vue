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
    <h2 id="patterns-title">Patterns &amp; Examples</h2>
    <p>{{ copy('用已有组件和材质验证组合方式。', 'Compositions using existing components and materials.') }}</p>
    <h3>{{ copy('组合模式', 'Patterns') }}</h3>
    <MaterialShowcaseContainer id="component-nested-surfaces" class="component-anchor">
      <template #heading><h4>{{ copy('独立玻璃物件与嵌套表面', 'Glass objects and nested surfaces') }}</h4></template>
      <GlassObjectsShowcase />
      <template #code><CodeBlock title="GlassObjectsShowcase.vue" :code="glassSource" /></template>
    </MaterialShowcaseContainer>
    <MaterialShowcaseContainer id="component-device-filter" class="component-anchor">
      <template #heading><h4>{{ copy('设备筛选面板', 'Device filter panel') }}</h4></template>
      <DeviceFilterShowcase />
      <template #spec>
        <p>Input · Select / Popper · Radio · Button · Alert</p>
        <ShowcaseReferences v-bind="ownership.patterns['device-filter']" />
      </template>
      <template #code><CodeBlock title="DeviceFilterShowcase.vue" :code="filterSource" /></template>
    </MaterialShowcaseContainer>
    <MaterialShowcaseContainer id="component-elements" class="component-anchor">
      <template #heading><h4>{{ copy('状态与导航元素', 'Status and navigation elements') }}</h4></template>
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
    <h3>{{ copy('应用示例', 'Application Examples') }}</h3>
    <MaterialShowcaseContainer id="component-device-status" class="component-anchor">
      <template #heading><h4>{{ copy('设备在线状态', 'Device status') }}</h4></template>
      <ScanShowcase />
      <template #spec>
        <p>{{ copy('业务示例。设备名称和状态为演示数据。', 'Business example using sample device names and states.') }}</p>
        <ShowcaseReferences v-bind="ownership.examples['device-status']" />
      </template>
      <template #code><CodeBlock title="ScanShowcase.vue" :code="scanSource" /></template>
    </MaterialShowcaseContainer>
    <MaterialShowcaseContainer id="component-payment-card" class="component-anchor">
      <template #heading><h4>{{ copy('信用卡材质组合', 'Payment card materials') }}</h4></template>
      <VisaCardShowcase />
      <template #spec>
        <p>{{ copy('业务示例。卡号、持卡人和标记仅用于材质演示。', 'Business example using sample card details and branding.') }}</p>
        <ShowcaseReferences v-bind="ownership.examples['payment-card']" />
      </template>
      <template #code><CodeBlock title="VisaCardShowcase.vue" :code="visaSource" /></template>
    </MaterialShowcaseContainer>
  </section>
</template>

<style scoped>
.kit-patterns > .material-showcase { padding: var(--fg-space-6) 0; border-block-start: 1px solid var(--fg-divider); }
.kit-patterns h3 { margin-top: 0; }
.kit-patterns p { color: var(--fg-text-secondary); }
</style>
