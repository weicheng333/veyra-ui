<script setup lang="ts">
import { computed, ref } from 'vue'
import { VCatalogFilter, type CatalogFilterGroup } from '@veyra-ui/theme-soft-relief'
// App entry (src/main.ts): import '@veyra-ui/theme-soft-relief/style.css'

const props = defineProps<{ english?: boolean }>()

const activeFlat = ref('ui')
const activeAccordion = ref('button')

const flatGroups = computed<readonly CatalogFilterGroup[]>(() => [
  {
    id: 'access',
    label: props.english ? 'Access' : '权限 / Access',
    items: [
      { id: 'all', label: props.english ? 'All skills' : '全部技能', count: 397 },
      { id: 'paid', label: props.english ? 'Paid' : '会员专享', count: 348 },
      { id: 'free', label: props.english ? 'Free' : '免费开放', count: 49 },
    ],
  },
  {
    id: 'category',
    label: props.english ? 'Category' : '分类 / Category',
    items: [
      { id: 'ui', label: 'UI & Product', count: 100 },
      { id: 'motion', label: 'Video & Motion', count: 82 },
      { id: 'data', label: 'Data & Charts', count: 78 },
      { id: 'type', label: 'Typography', count: 28 },
    ],
  },
])

const accordionGroups = computed<readonly CatalogFilterGroup[]>(() => [
  {
    id: 'basic',
    label: props.english ? 'Basic' : '基础组件',
    items: [
      { id: 'button', label: props.english ? 'Button' : '按钮' },
      { id: 'icon', label: props.english ? 'Icon' : '图标' },
      { id: 'link', label: props.english ? 'Link' : '链接' },
    ],
  },
  {
    id: 'form',
    label: props.english ? 'Form' : '表单组件',
    items: [
      { id: 'input', label: props.english ? 'Input' : '输入框' },
      { id: 'select', label: props.english ? 'Select' : '选择器' },
      { id: 'switch', label: props.english ? 'Switch' : '开关' },
    ],
  },
  {
    id: 'patterns',
    label: props.english ? 'Patterns' : '常用交互模式',
    items: [
      { id: 'directory', label: props.english ? 'Catalog Filter' : '资源筛选器 / 目录' },
      { id: 'command', label: props.english ? 'Command Palette' : '命令搜索面板' },
      { id: 'nav-tabs', label: props.english ? 'Nav Tabs' : '标签式导航' },
    ],
  },
])
</script>

<template>
  <div class="catalog-filter-demo-grid">
    <div class="catalog-filter-demo-col">
      <p class="catalog-filter-demo-caption">
        {{ english ? 'Flat Filter Mode (mode="flat")' : '平铺筛选模式（mode="flat"）' }}
      </p>
      <VCatalogFilter
        v-model="activeFlat"
        mode="flat"
        :groups="flatGroups"
        :aria-label="english ? 'Flat catalog filter' : '平铺资源筛选器'"
      />
    </div>

    <div class="catalog-filter-demo-col">
      <p class="catalog-filter-demo-caption">
        {{ english ? 'Accordion Directory Mode (mode="accordion")' : '手风琴目录模式（mode="accordion"）' }}
      </p>
      <VCatalogFilter
        v-model="activeAccordion"
        mode="accordion"
        accordion
        :groups="accordionGroups"
        :aria-label="english ? 'Accordion directory' : '手风琴分类目录'"
      />
    </div>
  </div>
</template>

<style scoped>
.catalog-filter-demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 268px));
  gap: 24px 32px;
  align-items: start;
}

.catalog-filter-demo-col {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.catalog-filter-demo-caption {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}
</style>
