<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { VCollapseTransition } from '@veyra-ui/theme-soft-relief/collapse-transition'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import { ArrowRight } from '@element-plus/icons-vue'

const props = defineProps<{
  groups: readonly {
    id: string
    label: string
    items: readonly { id: string; label: string }[]
  }[]
  activeId: string
  emptyLabel: string
  capabilityDirectory?: boolean
  searching?: boolean
  accordion?: boolean
}>()
const emit = defineEmits<{ select: [id: string] }>()
const scrollArea = ref<HTMLElement | null>(null)
const directoryId = useId()
const openGroups = ref(new Set<string>())
const searchFoldedGroups = ref(new Set<string>())
const activeGroup = computed(() => props.groups.find(group => group.items.some(item => item.id === props.activeId)))

let lastOpenedActiveId: string | undefined
watch(() => [props.activeId, activeGroup.value?.id] as const, ([activeId, groupId], previous) => {
  if (previous?.[0] !== activeId) lastOpenedActiveId = undefined
  if (!groupId || lastOpenedActiveId === activeId) return
  if (props.accordion) openGroups.value.clear()
  openGroups.value.add(groupId)
  lastOpenedActiveId = activeId
}, { immediate: true })
watch(() => props.searching, () => searchFoldedGroups.value.clear())

function isExpanded(id: string) {
  return props.searching ? !searchFoldedGroups.value.has(id) : openGroups.value.has(id)
}

function toggleGroup(id: string) {
  const groups = props.searching ? searchFoldedGroups.value : openGroups.value
  if (groups.has(id)) groups.delete(id)
  else {
    if (props.accordion && !props.searching) groups.clear()
    groups.add(id)
  }
}

function revealActiveItem() {
  if (!activeGroup.value || !isExpanded(activeGroup.value.id)) return
  const area = scrollArea.value
  const active = area?.querySelector('[aria-current="true"]')
  if (!area || !active?.getClientRects().length) return
  const viewport = area.getBoundingClientRect()
  const item = active.getBoundingClientRect()
  const margin = 6
  if (item.top < viewport.top + margin) area.scrollTop += item.top - viewport.top - margin
  else if (item.bottom > viewport.bottom - margin) area.scrollTop += item.bottom - viewport.bottom + margin
}

watch([scrollArea, () => props.activeId, () => props.groups], revealActiveItem, { flush: 'post' })
watch(scrollArea, (area, _, onCleanup) => {
  if (!area) return
  const observer = new ResizeObserver(revealActiveItem)
  observer.observe(area)
  onCleanup(() => observer.disconnect())
})
</script>

<template>
  <div ref="scrollArea" class="workbench-directory">
    <section v-for="group in groups" :key="group.id" class="directory-group">
      <h4>
        <button
          type="button"
          class="directory-group-toggle"
          :class="{ 'has-current-item': activeGroup?.id === group.id }"
          :aria-expanded="isExpanded(group.id)"
          :aria-controls="`${directoryId}-${group.id}`"
          @click="toggleGroup(group.id)"
        >
          <VIcon class="directory-chevron" aria-hidden="true"><ArrowRight /></VIcon>
          <span class="directory-group-label">{{ group.label }}</span>
          <span class="directory-group-count" aria-hidden="true">{{ group.items.length }}</span>
        </button>
      </h4>
      <VCollapseTransition @after-enter="revealActiveItem">
        <ul v-show="isExpanded(group.id)" :id="`${directoryId}-${group.id}`">
          <li v-for="item in group.items" :key="item.id">
            <button
              type="button"
              class="theme-directory-row mg-sidebar-item"
              :class="{ 'active is-active': item.id === activeId }"
              :aria-current="item.id === activeId ? 'true' : undefined"
              :data-cap-select="capabilityDirectory ? item.id : undefined"
              @click="emit('select', item.id)"
            >{{ item.label }}</button>
          </li>
        </ul>
      </VCollapseTransition>
    </section>
    <p v-if="!groups.length" class="directory-empty" role="status">{{ emptyLabel }}</p>
  </div>
</template>

<style scoped>
.workbench-directory {
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow-y: auto;
  padding-inline-end: 4px;
  text-align: start;
  font-family: var(--font-display);
}
.directory-group { margin-block-end: 2px; }
.directory-group h4 { margin: 0; }
.directory-group ul {
  list-style: none;
  margin: 0;
  padding: 0;
  padding-inline-start: var(--uds-space-5, 20px);
  padding-block-end: var(--uds-space-2, 8px);
  display: grid;
  gap: 2px;
}
.directory-group-toggle {
  display: flex;
  align-items: center;
  gap: var(--uds-space-2, 8px);
  width: 100%;
  min-height: 38px;
  padding: var(--uds-space-2, 8px) var(--uds-space-3, 12px);
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--directory-fg, var(--fg));
  text-align: start;
  font-family: inherit;
  font-size: var(--uds-type-small-size, 14px);
  font-weight: 600;
  line-height: var(--uds-type-small-leading, 1.4);
  cursor: pointer;
}
.directory-group-toggle:hover {
  background: color-mix(in srgb, var(--directory-fg, var(--fg)) 6%, transparent);
}
.directory-group-toggle.has-current-item[aria-expanded="false"] {
  color: var(--directory-accent, var(--accent, var(--fg)));
}
.directory-chevron { flex: none; transition: transform 180ms ease; }
@media (prefers-reduced-motion: reduce) {
  .directory-chevron,
  .workbench-directory :deep(.el-collapse-transition) { transition: none !important; }
}
.directory-group-toggle[aria-expanded="true"] .directory-chevron { transform: rotate(90deg); }
.directory-group-label { flex: 1; }
.directory-group-count {
  color: var(--directory-muted, var(--muted));
  font-size: var(--uds-type-caption-size, 12px);
  font-weight: var(--uds-type-caption-weight, 500);
  font-variant-numeric: tabular-nums;
}
.workbench-directory .directory-group .theme-directory-row {
  justify-content: flex-start;
  font-family: inherit;
  font-size: var(--uds-type-caption-size, 12px);
  line-height: var(--uds-type-caption-leading, 1.3);
}
.directory-empty {
  margin: 4px 0;
  color: var(--directory-muted, var(--muted));
  font-size: 12.5px;
}
</style>
