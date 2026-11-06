<template>
  <aside class="td-sidebar" :class="{ 'is-collapsed': collapsed }">
    <div class="td-sidebar-head">
      <button
        class="td-sidebar-toggle"
        type="button"
        :title="collapsed ? t('samples.expand') : t('samples.collapse')"
        :aria-label="collapsed ? t('samples.expand') : t('samples.collapse')"
        :aria-expanded="!collapsed"
        @click="toggle"
      >{{ collapsed ? '›' : '‹' }}</button>
      <span v-if="!collapsed" class="td-sidebar-title">{{ t('samples.sidebarTitle') }}</span>
    </div>

    <nav v-if="!collapsed" class="td-sidebar-nav" :aria-label="t('samples.sidebarTitle')">
      <div v-for="category in SAMPLE_CATEGORIES" :key="category" class="td-side-group">
        <div class="td-side-label">{{ t('samples.category.' + category) }}</div>
        <button
          v-for="item in grouped[category]"
          :key="item.id"
          type="button"
          class="td-side-link"
          :class="{ active: item.id === activeId }"
          :aria-current="item.id === activeId ? 'true' : undefined"
          @click="$emit('navigate', item.id)"
        >{{ t(item.nameKey) }}</button>
      </div>
    </nav>

    <nav v-else class="td-side-rail" :aria-label="t('samples.sidebarTitle')">
      <button
        v-for="item in flatItems"
        :key="item.id"
        type="button"
        class="td-side-rail-item"
        :class="{ active: item.id === activeId }"
        :title="t(item.nameKey)"
        :aria-label="t(item.nameKey)"
        :aria-current="item.id === activeId ? 'true' : undefined"
        @click="$emit('navigate', item.id)"
      >{{ initial(item.nameKey) }}</button>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { SAMPLE_CATEGORIES, type ComponentSample, type SampleCategory } from '../data/componentSamples'

const props = defineProps<{
  items: ComponentSample[]
  activeId: string
}>()

defineEmits<{
  (e: 'navigate', id: string): void
}>()

const { t } = useI18n()

const STORAGE_KEY = 'dsg.theme-detail.sidebar-collapsed'

const collapsed = ref(false)
try {
  collapsed.value = localStorage.getItem(STORAGE_KEY) === '1'
} catch {
  collapsed.value = false
}

function toggle(): void {
  collapsed.value = !collapsed.value
  try {
    localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0')
  } catch {
    /* ignore storage failures */
  }
}

const grouped = computed<Record<SampleCategory, ComponentSample[]>>(() => {
  const result: Record<SampleCategory, ComponentSample[]> = {
    basic: [],
    form: [],
    data: [],
    feedback: [],
  }
  for (const item of props.items) {
    result[item.category].push(item)
  }
  return result
})

const flatItems = computed(() => props.items)

function initial(key: string): string {
  const label = t(key)
  return (label || '?').charAt(0).toUpperCase()
}
</script>
