<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { VStatistic } from '@veyra-ui/theme-flat-glass'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import ShowcaseReferences from './ShowcaseReferences.vue'
const { locale } = useI18n()
const copy = (cn: string, en: string) => locale.value === 'zh-CN' ? cn : en
</script>

<template>
  <div class="fg-grid fg-grid--2">
    <MaterialShowcaseContainer as="section" data-spec-group="glass-card">
      <div class="fg-card fg-stack"><strong>Glass Card</strong><div class="fg-surface fg-surface--compact">{{ copy('卡内细节', 'Nested details') }}</div></div>
      <template #spec>
        <p>{{ copy('独立卡片使用 .fg-card，卡内次级内容使用 .fg-surface。', 'Use .fg-card for the standalone card and .fg-surface for nested details.') }}</p>
        <ShowcaseReferences :components="['card']" :materials="['surface']" :foundations="['spacing']" />
      </template>
    </MaterialShowcaseContainer>
    <MaterialShowcaseContainer as="section" data-spec-group="glass-panel">
      <div class="fg-panel fg-stack"><strong>Glass Panel</strong><VStatistic :title="copy('在线设备', 'Online devices')" :value="2" /></div>
      <template #spec>
        <p>{{ copy('使用 .fg-panel 承载汇总数据，用 Element Plus Statistic 表达数值。', 'Use .fg-panel to contain a summary and Element Plus Statistic to present its value.') }}</p>
        <ShowcaseReferences :components="['statistic']" :materials="['surface']" :foundations="['grid']" />
      </template>
    </MaterialShowcaseContainer>
  </div>
</template>
