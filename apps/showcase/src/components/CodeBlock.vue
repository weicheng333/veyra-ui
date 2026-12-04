<template>
  <div class="code-block fg-code" :class="{ 'code-block--unlabeled': !hasTabs && !items[0]?.label }" data-lk-off>
    <div v-if="hasTabs || items[0]?.label" class="code-head fg-code-head">
      <div v-if="hasTabs" class="code-tabs" role="tablist" :aria-label="t('code.tabs')">
        <button
          v-for="(tab, i) in tabs"
          :key="i"
          type="button"
          class="code-tab"
          role="tab"
          :aria-selected="i === activeIndex"
          :tabindex="i === activeIndex ? 0 : -1"
          :class="{ active: i === activeIndex }"
          @click="selectTab(i)"
          @keydown="onTabKeydown($event, i)"
        >{{ tab.label }}</button>
      </div>
      <span v-else class="code-title fg-code-title">{{ items[0]?.label }}</span>
    </div>
    <div class="code-actions">
      <VTooltip :content="copied ? t('common.copied') : t('a11y.copyCode')" :trigger="['hover', 'focus']" placement="top" :show-after="150">
        <button class="code-copy fg-code-copy" type="button" :aria-label="t('a11y.copyCode')" @click="copyCode">
          <VIcon aria-hidden="true"><component :is="copied ? Check : CopyDocument" /></VIcon>
        </button>
      </VTooltip>
    </div>
    <span class="sr-only" aria-live="polite">{{ copied ? t('common.copied') : '' }}</span>
    <pre class="code-wrap"><code>{{ activeCode }}</code></pre>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, CopyDocument } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VTooltip } from '@veyra-ui/theme-flat-glass/tooltip'
import 'element-plus/theme-chalk/el-tooltip.css'
import 'element-plus/theme-chalk/el-popper.css'
import { useI18n } from 'vue-i18n'

interface CodeTab {
  label: string
  code: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    code?: string
    tabs?: CodeTab[]
  }>(),
  {
    title: '',
    code: '',
    tabs: () => [],
  },
)

const { t } = useI18n()

const hasTabs = computed(() => props.tabs.length >= 2)
const items = computed<CodeTab[]>(() =>
  props.tabs.length > 0 ? props.tabs : [{ label: props.title, code: props.code }],
)
const activeIndex = ref(0)
const activeCode = computed(() => items.value[activeIndex.value]?.code ?? '')
const copied = ref(false)

function selectTab(i: number): void {
  activeIndex.value = i
}

function onTabKeydown(event: KeyboardEvent, index: number): void {
  const last = props.tabs.length - 1
  let next = index
  if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1
  else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = last
  else return
  event.preventDefault()
  selectTab(next)
  const tablist = (event.currentTarget as HTMLElement).closest('[role="tablist"]')
  tablist?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
}

async function copyCode(): Promise<void> {
  try {
    await navigator.clipboard.writeText(activeCode.value)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1400)
  } catch {
    copied.value = false
  }
}
</script>

<style scoped>
.code-block, .code-head {
  --cb-bg: var(--lk-well, var(--fg-surface-deep, #18181c));
  --cb-fg: var(--fg, var(--fg-code-text, #e2e2e7));
  --cb-muted: var(--muted, var(--fg-text-secondary, #9999a2));
  --cb-line: var(--line, var(--fg-divider, rgba(255, 255, 255, 0.1)));
  --cb-accent: var(--accent, var(--fg-accent-light-5, #fab18a));
}
.code-block {
  --cb-copy-size: 34px;
  --cb-copy-top: 6px;
  --cb-copy-end: 12px;
  position: relative;
  border-radius: 16px;
  border: 1px solid var(--cb-line);
  background: var(--cb-bg);
  color: var(--cb-fg);
  overflow: hidden;
}

.code-head {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  height: auto;
  min-height: calc(var(--cb-copy-size) + 2 * var(--cb-copy-top) + 1px);
  padding: var(--cb-copy-top) calc(var(--cb-copy-end) + var(--cb-copy-size) + 10px) var(--cb-copy-top) 12px;
  border-bottom: 1px solid var(--cb-line);
}

.code-actions {
  position: absolute;
  inset-block-start: var(--cb-copy-top);
  inset-inline-end: var(--cb-copy-end);
  z-index: 1;
  display: flex;
}
.code-block pre.code-wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
.code-block--unlabeled pre.code-wrap { padding-inline-end: calc(var(--cb-copy-end) + var(--cb-copy-size) + 12px); }

.code-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--cb-fg) 6%, transparent);
  overflow-x: auto;
  min-width: 0;
}

.code-tab {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--cb-muted);
  font: 500 12px/1.4 'DM Mono', monospace;
  padding: 5px 12px;
  border-radius: 8px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 140ms ease, background 140ms ease, box-shadow 140ms ease;
}

.code-tab:hover {
  color: var(--cb-fg);
}

.code-tab.active {
  color: var(--cb-fg);
  font-weight: 600;
  background: var(--lk-raised, rgba(255, 255, 255, 0.12));
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.14),
    inset 0 -2px 0 var(--cb-accent);
}

.code-title {
  font: 500 12px/1.4 'DM Mono', monospace;
  color: var(--cb-muted);
  overflow-wrap: anywhere;
}

.code-copy {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 9px;
  inline-size: var(--cb-copy-size);
  block-size: var(--cb-copy-size);
  padding: 6px;
  background: color-mix(in srgb, var(--cb-fg) 8%, transparent);
  color: var(--cb-accent);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  transition: background 140ms ease, color 140ms ease;
}

.code-copy:hover {
  background: color-mix(in srgb, var(--cb-fg) 14%, transparent);
}

.code-block pre {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
  font: 400 12.5px/1.65 'DM Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--cb-fg);
}
</style>
