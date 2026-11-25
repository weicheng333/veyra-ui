<script setup lang="ts">
import { computed, ref } from 'vue'
import NavSegmented from './NavSegmented.vue'
import ElementsShowcase from './ElementsShowcase.vue'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import ShowcaseReferences from './ShowcaseReferences.vue'
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()
const copy = (cn: string, en: string) => locale.value === 'zh-CN' ? cn : en
const currentView = ref('overview')
const navigation = computed(() => [
  { value: 'overview', label: copy('概览', 'Overview') },
  { value: 'activity', label: copy('活动', 'Activity') },
])
</script>

<template>
  <div>
    <MaterialShowcaseContainer as="section" class="kit-navigation" data-spec-group="navigation">
      <nav class="fg-surface fg-surface--compact" :aria-label="copy('设备导航', 'Device navigation')">
        <NavSegmented v-model="currentView" :options="navigation" />
        <p aria-live="polite">{{ currentView === 'overview' ? copy('2 台设备在线', '2 devices online') : copy('最近活动：设置已同步', 'Latest activity: settings synced') }}</p>
      </nav>
      <template #spec>
        <p>{{ copy('切换行为由 Element Plus Segmented 提供，导航条使用轻表面，选中指示随活动项移动。', 'Element Plus Segmented provides view switching. The navigation uses a quiet surface, and the indicator follows the active item.') }}</p>
        <ShowcaseReferences :components="['segmented']" :materials="['surface']" :foundations="['motion']" />
      </template>
    </MaterialShowcaseContainer>
    <ElementsShowcase />
  </div>
</template>

<style scoped>
.kit-navigation { margin-bottom: var(--fg-space-4); }
.kit-navigation nav > p { margin: var(--fg-space-2) 0 0; color: var(--fg-text-secondary); }
</style>
