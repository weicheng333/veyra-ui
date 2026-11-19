<template>
  <aside class="fg-sidebar" :class="{ 'is-collapsed': collapsed }">
    <div class="fg-sidebar-head">
      <button
        class="fg-sidebar-toggle"
        type="button"
        :title="collapsed ? t('samples.expand') : t('samples.collapse')"
        :aria-label="collapsed ? t('samples.expand') : t('samples.collapse')"
        :aria-expanded="!collapsed"
        @click="toggle"
      >{{ collapsed ? '›' : '‹' }}</button>
      <span v-if="!collapsed" class="fg-sidebar-title">{{ t('samples.sidebarTitle') }}</span>
    </div>

    <nav v-if="!collapsed" class="fg-sidebar-nav" :aria-label="t('samples.sidebarTitle')">
      <div v-for="category in visibleCategories" :key="category" class="fg-side-group">
        <div class="fg-sidebar-label">{{ t('samples.category.' + category) }}</div>
        <button
          v-for="item in grouped[category]"
          :key="item.id"
          type="button"
          class="fg-sidebar-link"
          :aria-current="item.id === activeId ? 'true' : undefined"
          @click="$emit('navigate', item.id)"
        >{{ t(item.nameKey) }}</button>
      </div>
    </nav>

    <nav v-else class="fg-side-rail" :aria-label="t('samples.sidebarTitle')">
      <button
        v-for="item in flatItems"
        :key="item.id"
        type="button"
        class="fg-side-rail-item"
        :aria-current="item.id === activeId ? 'true' : undefined"
        :title="t(item.nameKey)"
        :aria-label="t(item.nameKey)"
        @click="$emit('navigate', item.id)"
      >{{ initial(item.nameKey) }}</button>
    </nav>

    <!-- The sidebar is sticky, so a back-to-top control at its bottom (last
         child of the aside, i.e. `#components > aside > button`) stays
         reachable while scrolling through the long component gallery. -->
    <button
      v-show="showBackToTop"
      class="fg-side-top"
      type="button"
      :title="t('samples.backToTop')"
      :aria-label="t('samples.backToTop')"
      @click="scrollToTop"
    >
      <span class="fg-side-top-icon" aria-hidden="true">↑</span>
      <span v-if="!collapsed" class="fg-side-top-label">{{ t('samples.backToTop') }}</span>
    </button>
  </aside>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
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

const STORAGE_KEY = 'pg.theme-detail.sidebar-collapsed'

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

const BACK_TO_TOP_OFFSET = 240
const showBackToTop = ref(false)
function onScroll(): void {
  showBackToTop.value = window.scrollY > BACK_TO_TOP_OFFSET
}
function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

const grouped = computed<Record<SampleCategory, ComponentSample[]>>(() => {
  const result: Record<SampleCategory, ComponentSample[]> = {
    surfaces: [],
    elements: [],
    components: [],
    effects: [],
  }
  for (const item of props.items) {
    result[item.category].push(item)
  }
  return result
})

const flatItems = computed(() => props.items)

const visibleCategories = computed(() =>
  SAMPLE_CATEGORIES.filter((category) => grouped.value[category].length > 0),
)

function initial(key: string): string {
  const label = t(key)
  return (label || '?').charAt(0).toUpperCase()
}
</script>
