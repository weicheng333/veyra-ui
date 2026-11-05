<template>
  <div class="code-block">
    <div class="code-head">
      <span v-if="hasTabs" ref="tabsEl" class="code-tabs">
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
          class="code-tab"
          :class="{ active: i === activeIndex }"
          @click="selectTab(i)"
        >{{ tab.label }}</button>
      </span>
      <span v-else class="code-title">{{ items[0]?.label }}</span>
      <button class="code-copy" type="button" @click="copyCode">{{ copied ? t('common.copied') : t('common.copy') }}</button>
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
  if (hasTabs.value) nextTick(measureTab)
})

onBeforeUnmount(() => {
  if (tabTimer !== undefined) window.clearTimeout(tabTimer)
})
</script>
