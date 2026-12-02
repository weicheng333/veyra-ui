<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Search, Promotion } from '@element-plus/icons-vue'
import { VIcon, VInput } from '@veyra-ui/theme-flat-glass'

export interface CommandBarItem {
  id: string
  label: string
  shortcut?: string
  group?: string
}

const props = withDefaults(defineProps<{
  commands: readonly CommandBarItem[]
  placeholder?: string
}>(), {
  placeholder: 'Search commands…',
})

const emit = defineEmits<{
  select: [item: CommandBarItem]
  search: [query: string]
}>()

const query = ref('')
const activeIndex = ref(0)
const runBtnEl = ref<HTMLElement>()
defineExpose({ runButtonEl: runBtnEl })

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.commands
  return props.commands.filter(item =>
    item.label.toLowerCase().includes(q) || (item.group ?? '').toLowerCase().includes(q),
  )
})

watch(query, val => {
  activeIndex.value = 0
  emit('search', val)
})

function onKeydown(e: KeyboardEvent) {
  if (!filtered.value.length) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % filtered.value.length
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + filtered.value.length) % filtered.value.length
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const current = filtered.value[activeIndex.value]
    if (current) emit('select', current)
  }
}

function triggerCurrent() {
  const current = filtered.value[activeIndex.value] ?? filtered.value[0]
  if (current) emit('select', current)
}
</script>

<template>
  <section
    class="fg-command-bar fg-card"
    @keydown="onKeydown"
  >
    <div class="cb-input-row">
      <slot name="prefix">
        <VIcon class="cb-search-icon" aria-hidden="true"><Search /></VIcon>
      </slot>
      <VInput
        v-model="query"
        size="small"
        clearable
        :placeholder="placeholder"
        aria-label="Command search"
      />
      <button
        ref="runBtnEl"
        type="button"
        class="fg-button fg-control--compact cb-run-btn"
        :disabled="!filtered.length"
        @click="triggerCurrent"
      >
        <VIcon aria-hidden="true"><Promotion /></VIcon>
        <span>Run</span>
      </button>
    </div>

    <div class="fg-surface fg-surface--compact cb-list-shell">
      <ul v-if="filtered.length" class="cb-list" role="listbox">
        <li v-for="(item, idx) in filtered" :key="item.id" role="option" :aria-selected="idx === activeIndex">
          <button
            type="button"
            class="cb-item"
            :class="{ 'is-active': idx === activeIndex }"
            @mouseenter="activeIndex = idx"
            @click="emit('select', item)"
          >
            <span class="cb-item-label">{{ item.label }}</span>
            <kbd v-if="item.shortcut" class="cb-kbd">{{ item.shortcut }}</kbd>
          </button>
        </li>
      </ul>
      <p v-else class="cb-empty">
        <slot name="empty">No matching commands</slot>
      </p>
    </div>
  </section>
</template>

<style scoped>
.fg-command-bar {
  width: min(460px, 100%);
  padding: 14px;
  display: grid;
  gap: 10px;
}
.cb-input-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}
.cb-search-icon {
  color: var(--fg-text-muted);
}
.cb-run-btn {
  white-space: nowrap;
}
.cb-list-shell {
  padding: 6px;
}
.cb-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 3px;
}
.cb-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--fg-text-secondary);
  font-size: 13px;
  cursor: pointer;
  text-align: start;
}
.cb-item.is-active {
  color: var(--fg-text-primary);
  border-color: var(--fg-divider);
  background: rgba(255, 255, 255, 0.05);
}
.cb-kbd {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 5px;
  border: 1px solid var(--fg-divider);
  color: var(--fg-text-muted);
}
.cb-empty {
  margin: 0;
  padding: 12px;
  text-align: center;
  font-size: 12.5px;
  color: var(--fg-text-muted);
}
</style>
