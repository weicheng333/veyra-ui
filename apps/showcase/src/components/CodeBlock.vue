<template>
  <div class="fg-code">
    <div class="fg-code-head">
      <span v-if="hasTabs" ref="tabsEl" class="fg-code-tabs" role="tablist" :aria-label="t('code.tabs')">
        <GooIndicator
          :left="tabGeo.left"
          :width="tabGeo.width"
          :height="22"
          :switching="tabSwitching"
        />
        <button
          v-for="(tab, i) in tabs"
          :key="i"
          type="button"
          class="fg-code-tab"
          role="tab"
          :aria-selected="i === activeIndex"
          :tabindex="i === activeIndex ? 0 : -1"
          :class="{ active: i === activeIndex }"
          @click="selectTab(i)"
          @keydown="onTabKeydown($event, i)"
        >{{ tab.label }}</button>
      </span>
      <span v-else class="fg-code-title">{{ items[0]?.label }}</span>
      <button class="fg-code-copy" type="button" :aria-label="t('a11y.copyCode')" @click="copyCode">{{ copied ? t('common.copied') : t('common.copy') }}</button>
      <span class="sr-only" aria-live="polite">{{ copied ? t('common.copied') : '' }}</span>
    </div>
    <pre><code>{{ activeCode }}</code></pre>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import GooIndicator from './GooIndicator.vue'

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

const tabsEl = ref<HTMLElement | null>(null)
const tabGeo = ref({ left: 0, width: 0 })
const tabSwitching = ref(false)
let tabTimer: number | undefined
let tabsObserver: ResizeObserver | undefined

const TAB_PAD_X = 10

function measureTab(): void {
  const el = tabsEl.value
  if (!el) return
  const active = el.querySelector<HTMLElement>('button.active')
  if (!active || active.offsetWidth === 0) {
    tabGeo.value = { left: 0, width: 0 }
    return
  }
  tabGeo.value = {
    left: active.offsetLeft - TAB_PAD_X,
    width: active.offsetWidth + TAB_PAD_X * 2,
  }
}

function triggerTabSwitch(): void {
  tabSwitching.value = true
  if (tabTimer !== undefined) window.clearTimeout(tabTimer)
  tabTimer = window.setTimeout(() => {
    tabSwitching.value = false
  }, 900)
}

function selectTab(i: number): void {
  if (i === activeIndex.value) return
  activeIndex.value = i
  nextTick(() => {
    measureTab()
    triggerTabSwitch()
  })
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
  nextTick(() => {
    tabsEl.value?.querySelectorAll<HTMLButtonElement>('.fg-code-tab')[next]?.focus()
  })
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

onMounted(() => {
  if (!tabsEl.value) return
  tabsObserver = new ResizeObserver(measureTab)
  tabsObserver.observe(tabsEl.value)
  nextTick(measureTab)
})

onBeforeUnmount(() => {
  if (tabTimer !== undefined) window.clearTimeout(tabTimer)
  tabsObserver?.disconnect()
})
</script>

<style scoped>
.fg-code-head { min-height: 35px; height: auto; }
.fg-code-tabs { min-width: 0; overflow-x: auto; }
.fg-code-tab, .fg-code-copy { flex: none; white-space: nowrap; }
.fg-code-title { overflow-wrap: anywhere; }
</style>
