<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDown, ArrowRight, Close, Expand, Fold, Search, Top } from '@element-plus/icons-vue'

const props = defineProps<{
  section: string
  groups: { id: string; label?: string; items: { id: string; label: string }[] }[]
  activeId: string
}>()
const emit = defineEmits<{ navigate: [id: string] }>()
const collapsed = defineModel<boolean>('collapsed', { required: true })
const search = defineModel<string>('search', { required: true })
const { t, locale } = useI18n()
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en
const mobileOpen = ref(false)
const wobbling = ref(false)
let wobbleTimer: number | undefined
const mobileToggle = ref<HTMLButtonElement>()
const list = ref<HTMLElement>()
const folded = ref(new Set<string>())
const groupKey = (id: string) => props.section + ':' + id
const isExpanded = (id: string) => Boolean(search.value && props.section === 'components') || !folded.value.has(groupKey(id))
const count = computed(() => props.groups.reduce((total, group) => total + group.items.length, 0))

function toggleGroup(id: string) {
  const key = groupKey(id)
  if (folded.value.has(key)) folded.value.delete(key)
  else folded.value.add(key)
}

function closeMobile(restoreFocus = false) {
  mobileOpen.value = false
  if (restoreFocus) mobileToggle.value?.focus()
}

function toggleMobile() {
  if (mobileOpen.value) return closeMobile()
  const button = mobileToggle.value
  const sidebar = button?.parentElement
  if (sidebar) {
    const stickyTop = Number.parseFloat(getComputedStyle(sidebar).top)
    const offset = sidebar.getBoundingClientRect().top - stickyTop
    if (offset > 0) window.scrollBy({ top: offset, behavior: 'instant' })
  }
  mobileOpen.value = true
}

function navigate(id: string) {
  closeMobile()
  emit('navigate', id)
}

function scrollTop() { window.scrollTo({ top: 0, behavior: 'instant' }) }

watch(() => props.section, () => closeMobile())

// Every collapse/expand gives the panel one short jiggle. Reset on the next
// tick so a rapid second click restarts the keyframes instead of being ignored.
watch(collapsed, () => {
  wobbling.value = false
  nextTick(() => {
    wobbling.value = true
    if (wobbleTimer !== undefined) window.clearTimeout(wobbleTimer)
    wobbleTimer = window.setTimeout(() => { wobbling.value = false }, 440)
  })
})
onBeforeUnmount(() => {
  if (wobbleTimer !== undefined) window.clearTimeout(wobbleTimer)
})

watch(() => props.activeId, async (id, oldId) => {
  const group = props.groups.find(item => item.items.some(entry => entry.id === id))
  if (group && !group.items.some(entry => entry.id === oldId)) folded.value.delete(groupKey(group.id))
  await nextTick()
  const container = list.value
  const current = container?.querySelector('[aria-current="location"]')
  if (!container || !current || container.clientHeight === 0 || container.contains(document.activeElement)) return
  const item = current.getBoundingClientRect()
  const bounds = container.getBoundingClientRect()
  if (item.top < bounds.top) container.scrollTop += item.top - bounds.top
  else if (item.bottom > bounds.bottom) container.scrollTop += item.bottom - bounds.bottom
})
</script>

<template>
  <aside class="kit-sidebar" :class="{ 'is-collapsed': collapsed, 'is-wobbling': wobbling, 'is-mobile-open': mobileOpen }" @keydown.esc="closeMobile(true)">
    <button ref="mobileToggle" type="button" class="kit-mobile-toggle" aria-controls="kit-directory" :aria-expanded="mobileOpen" @click="toggleMobile">
      <ElIcon aria-hidden="true"><component :is="mobileOpen ? Close : Expand" /></ElIcon>{{ copy('物料目录', 'Material index') }}
    </button>
    <div class="kit-sidebar-head">
      <strong>{{ copy('物料目录', 'Material index') }}</strong>
      <button class="kit-collapse" type="button" aria-controls="kit-directory" :aria-expanded="!collapsed"
        :aria-label="collapsed ? t('samples.expand') : t('samples.collapse')" :title="collapsed ? t('samples.expand') : t('samples.collapse')" @click="collapsed = !collapsed">
        <ElIcon aria-hidden="true"><component :is="collapsed ? Expand : Fold" /></ElIcon>
      </button>
    </div>
    <div id="kit-directory" class="kit-directory">
      <div v-if="section === 'components'" class="kit-directory-search">
        <ElInput v-model="search" type="search" :prefix-icon="Search" clearable :aria-label="copy('搜索组件', 'Search components')" :placeholder="copy('搜索组件', 'Search components')" />
        <span role="status">{{ count }} {{ copy('项', 'entries') }}</span>
      </div>
      <nav ref="list" class="kit-directory-list" :aria-label="copy('物料目录', 'Material index')">
        <p v-if="!count">{{ copy('未找到匹配的组件。', 'No matching components.') }}</p>
        <div v-for="group in groups" :key="group.id" class="kit-directory-group">
          <button v-if="group.label" class="kit-directory-label" type="button" :aria-expanded="isExpanded(group.id)" :disabled="Boolean(search && section === 'components')" @click="toggleGroup(group.id)">
            <ElIcon aria-hidden="true"><component :is="isExpanded(group.id) ? ArrowDown : ArrowRight" /></ElIcon>
            {{ group.label }}
          </button>
          <ul v-show="isExpanded(group.id)" :class="{ 'is-grouped': group.label }">
            <li v-for="item in group.items" :key="item.id">
              <a :href="'#' + item.id" :aria-current="item.id === activeId ? 'location' : undefined" @click.prevent="navigate(item.id)">{{ item.label }}</a>
            </li>
          </ul>
        </div>
      </nav>
      <button type="button" class="kit-top" @click="scrollTop"><ElIcon aria-hidden="true"><Top /></ElIcon>{{ t('samples.backToTop') }}</button>
    </div>
  </aside>
</template>

<style scoped>
.kit-sidebar {
  /* Compact index scale: the panel is a navigation rail, not body copy. */
  --kit-index-title: 14px;
  --kit-index-group: 11.5px;
  --kit-index-item: 12.5px;
  --kit-index-meta: 10.5px;
  position: sticky; top: var(--kit-sticky-top); z-index: 20; min-width: 0;
  background: color-mix(in srgb, var(--fg-canvas) 91%, var(--fg-text-primary));
  border-radius: var(--fg-radius-compact);
  font-family: Inter, system-ui, sans-serif;
}
.kit-sidebar.is-wobbling { animation: kit-index-jiggle 440ms cubic-bezier(.36,.07,.19,.97) both; }
@keyframes kit-index-jiggle {
  0%   { transform: translateX(0); }
  14%  { transform: translateX(-4px) rotate(-.55deg); }
  31%  { transform: translateX(3px) rotate(.42deg); }
  49%  { transform: translateX(-2.2px) rotate(-.3deg); }
  67%  { transform: translateX(1.3px) rotate(.16deg); }
  83%  { transform: translateX(-.6px); }
  100% { transform: none; }
}
@media (prefers-reduced-motion: reduce) { .kit-sidebar.is-wobbling { animation: none; } }
.kit-sidebar-head, .kit-directory-search, .kit-top { padding: 8px 10px; }
/* Top band: the panel's identity. Tinted fill + underline separates it from
   the quiet, borderless directory rows below. */
.kit-sidebar-head {
  display: flex; justify-content: space-between; align-items: center;
  padding-block: 9px 8px;
  border-bottom: 1px solid var(--fg-divider);
  background: color-mix(in srgb, var(--fg-text-primary) 5%, transparent);
  color: var(--fg-text-primary);
  font-size: var(--kit-index-title); font-weight: 600; letter-spacing: 0.02em;
}
.kit-sidebar button { font-family: inherit; color: inherit; background: transparent; border: 0; cursor: pointer; }
.kit-sidebar .el-icon { font-size: 13px; flex: none; }
.kit-sidebar .kit-collapse {
  display: grid; place-items: center; width: 24px; height: 24px; border-radius: 6px;
  border: 1px solid var(--fg-divider); color: var(--fg-text-secondary);
  transition: color 0.18s var(--uds-easing-standard, ease), background 0.18s var(--uds-easing-standard, ease),
    border-color 0.18s var(--uds-easing-standard, ease);
}
.kit-sidebar .kit-collapse:hover {
  color: var(--fg-accent-light-5, #fab18a);
  background: var(--fg-accent-soft, rgba(245, 106, 28, 0.10));
  border-color: var(--fg-accent-light-3, #f89155);
}
.kit-directory { display: flex; flex-direction: column; max-height: calc(100dvh - var(--kit-sticky-top) - 48px); }
.is-collapsed .kit-directory, .is-collapsed .kit-sidebar-head strong { display: none; }
.is-collapsed .kit-sidebar-head { justify-content: center; padding-inline: 0; border-bottom: 0; background: none; }
.kit-directory-search { color: var(--fg-text-secondary); font-size: var(--kit-index-meta); display: grid; gap: 6px; }
.kit-directory-search :deep(.el-input__inner) { font-family: inherit; font-size: 12px; }
.kit-directory-search :deep(input::-webkit-search-cancel-button) { appearance: none; }
.kit-directory-list { flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain; padding-inline: 6px; }
.kit-directory-group + .kit-directory-group { margin-top: 6px; }
.kit-directory-label, .kit-top { display: flex; gap: 6px; align-items: center; min-height: 28px; text-align: start; }
.kit-sidebar .kit-directory-label { font-size: var(--kit-index-group); font-weight: 600; color: var(--fg-text-secondary); }
.kit-directory-list ul { list-style: none; margin: 0; padding: 0; }
.kit-directory-list .is-grouped { padding-inline-start: 8px; }
.kit-directory-list a { box-sizing: border-box; min-height: 30px; display: flex; align-items: center; padding: 4px 8px; font-size: var(--kit-index-item); font-weight: 500; line-height: 1.3; color: var(--fg-text-primary); border-radius: 7px; overflow-wrap: anywhere; }
.kit-directory-list a:hover { background: color-mix(in srgb, var(--fg-text-primary) 7%, transparent); }
.kit-directory-list a[aria-current] { background: var(--fg-accent-soft); box-shadow: inset 2px 0 var(--fg-accent-primary); font-weight: 600; }
.kit-directory-list a:focus-visible, .kit-sidebar button:focus-visible { outline: none; box-shadow: var(--fg-focus-soft); }
/* Bottom utility: a quiet rule + muted caption, clearly not a directory item. */
.kit-sidebar .kit-top {
  flex: none;
  margin-top: auto;
  padding-block: 7px;
  border-top: 1px solid var(--fg-divider);
  color: var(--fg-text-muted);
  font-size: var(--kit-index-meta);
  letter-spacing: 0.04em;
  transition: color 0.18s var(--uds-easing-standard, ease), background 0.18s var(--uds-easing-standard, ease);
}
.kit-sidebar .kit-top .el-icon { font-size: 11px; color: var(--fg-accent-light-3, #f89155); }
.kit-sidebar .kit-top:hover {
  color: var(--fg-text-primary);
  background: color-mix(in srgb, var(--fg-text-primary) 7%, transparent);
}
.kit-sidebar .kit-top:hover .el-icon { color: var(--fg-accent-light-5, #fab18a); }
.kit-mobile-toggle { display: none; }
@media (max-width: 960px) {
  .kit-sidebar .kit-sidebar-head, .kit-sidebar .kit-directory { display: none; }
  .kit-sidebar .kit-mobile-toggle { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 6px 10px; font-size: var(--kit-index-item); }
  .kit-sidebar.is-mobile-open .kit-directory { display: flex; position: absolute; inset-inline: 0; max-height: min(65dvh, calc(100dvh - var(--kit-sticky-top) - 48px)); background: var(--fg-canvas); border: 1px solid var(--fg-divider); border-radius: var(--fg-radius-compact); }
}
</style>
