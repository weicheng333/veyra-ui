<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Search } from '@element-plus/icons-vue'
import CapabilityWorkbench from '../components/capabilities/CapabilityWorkbench.vue'
import { INTERACTION_SUBCATEGORIES } from '../data/themeTaxonomy'
import {
  SHARED_CAPABILITIES,
  THEME_CAPABILITY_BUNDLES,
  getCapabilityById,
  type SharedCapabilityRecord,
} from '../data/sharedCapabilities'

const { locale } = useI18n()
const route = useRoute()
const router = useRouter()
const lang = computed(() => (locale.value === 'zh-CN' ? 'zh' : 'en'))
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const search = ref('')
const selectedSubcategory = ref<string>('all')

const subcategoryCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const sub of INTERACTION_SUBCATEGORIES) counts.set(sub.id, 0)
  for (const cap of SHARED_CAPABILITIES) {
    counts.set(cap.subcategoryId, (counts.get(cap.subcategoryId) ?? 0) + 1)
  }
  return counts
})

const filteredCapabilities = computed(() => {
  const term = search.value.trim().toLowerCase()
  return SHARED_CAPABILITIES.filter(cap => {
    if (selectedSubcategory.value !== 'all' && cap.subcategoryId !== selectedSubcategory.value) return false
    if (!term) return true
    return [
      cap.id,
      cap.name.zh,
      cap.name.en,
      cap.subcategory.zh,
      cap.subcategory.en,
      cap.description.zh,
      cap.description.en,
      cap.motionModel,
      ...cap.triggers,
      ...cap.applicableCarriers,
    ].some(text => text.toLowerCase().includes(term))
  })
})

const groupedCapabilities = computed(() =>
  INTERACTION_SUBCATEGORIES
    .map(sub => ({
      subcategory: sub,
      items: filteredCapabilities.value.filter(cap => cap.subcategoryId === sub.id),
    }))
    .filter(group => group.items.length > 0),
)

const activeCapabilityId = ref<string>(
  typeof route.query.capability === 'string' && getCapabilityById(route.query.capability)
    ? route.query.capability
    : 'interaction-motion.physics.magnetic',
)

const activeCapability = computed<SharedCapabilityRecord>(
  () => getCapabilityById(activeCapabilityId.value) ?? SHARED_CAPABILITIES[0]!,
)

function selectCapability(id: string) {
  activeCapabilityId.value = id
  router.replace({ query: { ...route.query, capability: id } })
}

watch(
  () => route.query.capability,
  next => {
    if (typeof next === 'string' && getCapabilityById(next)) {
      activeCapabilityId.value = next
    }
  },
)
</script>

<template>
  <div class="page-wrap docs-page motion-lab-page">
    <div class="breadcrumb">
      <RouterLink to="/explore">{{ copy('产品概览', 'Library') }}</RouterLink>
      <span>/</span>
      {{ copy('共享交互与动效', 'Shared Interaction & Motion') }}
    </div>

    <header class="docs-hero">
      <div class="eyebrow"><span class="eyebrow-line"></span>{{ copy('跨主题共享能力平台 · 非主题第七分类', 'SHARED CAPABILITY PLATFORM · INDEPENDENT OF THEME TAXONOMY') }}</div>
      <h1 class="title-nowrap">{{ copy('共享交互与动效', 'Shared Interaction') }} <em>{{ copy('设计实验台', '& Motion Lab') }}</em></h1>
      <p class="lead">{{ copy('按统一分类字典的 12 个交互与动效二级分类集中管理全部真实共享能力。在此实时预览、调参、保存实验预设并查看主题引用与按需打包结果；实际被主题引用的能力会自动呈现在对应主题的「交互与动效」栏目下。', 'Centralized registry and live parameter workbench organized by the 12 official Interaction & Motion subcategories. Capabilities referenced by a theme appear automatically in that theme’s Interaction & Motion section with isolated presets.') }}</p>
    </header>

    <section class="lab-controls fg-surface fg-surface--compact" :aria-label="copy('能力筛选与搜索', 'Filter and search capabilities')">
      <div class="lab-search-row">
        <ElInput
          v-model="search"
          type="search"
          clearable
          :prefix-icon="Search"
          :aria-label="copy('搜索共享交互与动效能力', 'Search shared capabilities')"
          :placeholder="copy('搜索能力名称、ID、触发方式、载体或运动模型…', 'Search capability name, ID, trigger, carrier or motion model…')"
        />
        <span class="lab-count" role="status">
          {{ filteredCapabilities.length }} / {{ SHARED_CAPABILITIES.length }} {{ copy('项已实现能力', 'implemented capabilities') }}
        </span>
      </div>

      <div class="lab-subcat-bar" role="group" :aria-label="copy('按交互与动效 12 个标准二级分类筛选', 'Filter by 12 Interaction & Motion subcategories')">
        <button
          type="button"
          class="lab-subcat-pill"
          :class="{ 'is-active': selectedSubcategory === 'all' }"
          @click="selectedSubcategory = 'all'"
        >
          {{ copy('全部分类', 'All') }} ({{ SHARED_CAPABILITIES.length }})
        </button>
        <button
          v-for="sub in INTERACTION_SUBCATEGORIES"
          :key="sub.id"
          type="button"
          class="lab-subcat-pill"
          :class="{
            'is-active': selectedSubcategory === sub.id,
            'is-empty': (subcategoryCounts.get(sub.id) ?? 0) === 0,
          }"
          :data-subcat-id="sub.id"
          @click="selectedSubcategory = sub.id"
        >
          {{ sub.name[lang] }} <span>{{ subcategoryCounts.get(sub.id) ?? 0 }}</span>
        </button>
      </div>
    </section>

    <div class="lab-workspace">
      <aside class="lab-sidebar fg-surface fg-surface--spec" :aria-label="copy('共享能力目录', 'Shared capability directory')">
        <template v-if="groupedCapabilities.length">
          <div v-for="group in groupedCapabilities" :key="group.subcategory.id" class="lab-group">
            <h3>{{ group.subcategory.name[lang] }}</h3>
            <ul>
              <li v-for="cap in group.items" :key="cap.id">
                <button
                  type="button"
                  class="lab-cap-item"
                  :class="{ 'is-active': cap.id === activeCapability.id }"
                  :data-cap-select="cap.id"
                  @click="selectCapability(cap.id)"
                >
                  <strong>{{ cap.name[lang] }}</strong>
                  <small>{{ cap.id }}</small>
                  <div class="lab-cap-tags">
                    <span>{{ cap.motionModel }}</span>
                    <span>{{ cap.usedByThemes.length }} {{ copy('个主题引用', 'themes') }}</span>
                  </div>
                </button>
              </li>
            </ul>
          </div>
        </template>
        <p v-else class="lab-empty">
          {{ copy('当前二级分类暂无已实现的共享能力（按规范保留完整 12 类分类字典，不伪造占位能力）。', 'No implemented shared capability in this subcategory yet (all 12 taxonomy subcategories are preserved without filler items).') }}
        </p>
      </aside>

      <main class="lab-main">
        <CapabilityWorkbench :capability="activeCapability" />
      </main>
    </div>

    <section class="lab-bundles">
      <h2>{{ copy('多主题按需打包与引用总览', 'Theme Bundling & Reference Matrix') }}</h2>
      <div class="lab-bundle-grid">
        <article v-for="bundle in THEME_CAPABILITY_BUNDLES" :key="bundle.themeId" class="fg-card lab-bundle-card">
          <header class="lab-bundle-head">
            <div>
              <h3>{{ bundle.name[lang] }}</h3>
              <code>{{ bundle.packageName }}/capabilities</code>
            </div>
            <RouterLink :to="bundle.route">{{ copy('进入主题动效栏目 →', 'Open theme section →') }}</RouterLink>
          </header>
          <dl class="lab-bundle-dl">
            <div><dt>{{ copy('直接引用', 'Direct capabilities') }}</dt><dd><code>{{ bundle.directCapabilities.join(', ') }}</code></dd></div>
            <div><dt>{{ copy('自动解析传递依赖', 'Transitive deps') }}</dt><dd><code>{{ bundle.transitiveDependencies.join(', ') || '—' }}</code></dd></div>
            <div><dt>{{ copy('已剔除未使用能力', 'Tree-shaken excluded') }}</dt><dd><code>{{ bundle.excludedCapabilities.join(', ') || '—' }}</code></dd></div>
            <div><dt>{{ copy('内联产物体积 (JS / CSS)', 'Inlined bundle size') }}</dt><dd><code>{{ bundle.artifacts.js.bytes }}B / {{ bundle.artifacts.css.bytes }}B</code></dd></div>
          </dl>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.lab-controls { padding: 16px; display: grid; gap: 12px; margin-bottom: 24px; }
.lab-search-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 14px; align-items: center; }
.lab-count { font-size: 13px; color: var(--fg-text-secondary, #9999a2); white-space: nowrap; }
.lab-subcat-bar { display: flex; flex-wrap: wrap; gap: 8px; }
.lab-subcat-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.12));
  background: transparent;
  color: var(--fg-text-secondary, #9999a2);
  font-size: 12px;
  cursor: pointer;
}
.lab-subcat-pill span { font-size: 11px; opacity: 0.7; }
.lab-subcat-pill.is-empty { opacity: 0.55; }
.lab-subcat-pill.is-active {
  opacity: 1;
  color: var(--fg-text-primary, #e7e7e9);
  border-color: var(--fg-accent-primary, #f56a1c);
  background: var(--fg-accent-soft, rgba(245, 106, 28, 0.14));
}
.lab-workspace {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}
.lab-sidebar { padding: 16px; display: grid; gap: 16px; position: sticky; top: calc(var(--shell-topbar-h, 68px) + 16px); }
.lab-group h3 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--fg-text-muted, #85858e); }
.lab-group ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
.lab-cap-item {
  width: 100%;
  text-align: start;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--fg-divider, rgba(255, 255, 255, 0.08));
  background: transparent;
  color: var(--fg-text-primary, #e7e7e9);
  cursor: pointer;
  display: grid;
  gap: 4px;
}
.lab-cap-item small { font-size: 11px; color: var(--fg-text-muted, #85858e); overflow-wrap: anywhere; }
.lab-cap-item.is-active {
  border-color: var(--fg-accent-primary, #f56a1c);
  background: var(--fg-accent-soft, rgba(245, 106, 28, 0.12));
}
.lab-cap-tags { display: flex; gap: 8px; font-size: 11px; color: var(--fg-text-secondary, #9999a2); }
.lab-empty { margin: 0; font-size: 13px; color: var(--fg-text-secondary, #9999a2); line-height: 1.6; }
.lab-main { min-width: 0; }
.lab-bundles { margin-top: 40px; }
.lab-bundle-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 20px; margin-top: 16px; }
.lab-bundle-card { padding: 20px; display: grid; gap: 14px; }
.lab-bundle-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 10px; }
.lab-bundle-head h3 { margin: 0 0 4px; }
.lab-bundle-head a { color: var(--fg-accent-light-5, #fab18a); text-decoration: underline; text-underline-offset: 0.2em; font-size: 13px; }
.lab-bundle-dl { display: grid; gap: 8px; margin: 0; }
.lab-bundle-dl dt { font-size: 11px; color: var(--fg-text-muted, #85858e); text-transform: uppercase; }
.lab-bundle-dl dd { margin: 2px 0 0; font-size: 13px; overflow-wrap: anywhere; }
@media (max-width: 960px) {
  .lab-workspace { grid-template-columns: 1fr; }
  .lab-sidebar { position: static; }
  .lab-search-row { grid-template-columns: 1fr; }
}
</style>
