<template>
  <div class="elements-showcase">
    <MaterialShowcaseContainer as="section" class="elements-group" data-spec-group="muted-text">
      <template #heading><span class="elements-label">{{ t('samples.elementMuted') }}</span></template>
      <span class="fg-text-muted">{{ t('detail.primaryDevice') }}</span>
      <template #spec>
        <p>{{ copy('用 .fg-text-muted 表示次要信息。按实际背景复核文字对比度。', 'Use .fg-text-muted for supplementary information. Check contrast against the actual background.') }}</p>
        <ShowcaseReferences :foundations="['colors']" />
      </template>
    </MaterialShowcaseContainer>
    <MaterialShowcaseContainer as="section" class="elements-group" data-spec-group="device-icon">
      <template #heading><span class="elements-label">{{ t('samples.elementIcon') }}</span></template>
      <span class="fg-device-icon" aria-hidden="true"><VIcon><House /></VIcon></span>
      <template #spec>
        <p>{{ copy('设备图标使用 Element Plus Icons，图标容器使用 .fg-device-icon。', 'Use Element Plus Icons inside .fg-device-icon for the device glyph.') }}</p>
        <ShowcaseReferences :foundations="['icons']" />
      </template>
    </MaterialShowcaseContainer>
  </div>
</template>

<script setup lang="ts">
import { House } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass'
import { useI18n } from 'vue-i18n'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import ShowcaseReferences from './ShowcaseReferences.vue'

const { t, locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en
</script>

<style scoped>
.elements-showcase { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); align-items: start; }
</style>
