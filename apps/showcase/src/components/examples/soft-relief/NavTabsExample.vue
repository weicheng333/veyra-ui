<script setup lang="ts">
import { computed, defineComponent, h, ref } from 'vue'
import { VNavTabs, type NavTabItem } from '@veyra-ui/theme-soft-relief'
// App entry (src/main.ts): import '@veyra-ui/theme-soft-relief/style.css'

const props = defineProps<{ english?: boolean }>()
const items = computed<readonly NavTabItem[]>(() => [
  { id: 'themes', href: 'themes', label: props.english ? 'Themes' : '主题' },
  { id: 'motion', href: 'motion', label: props.english ? 'Motion' : '共享交互与动效' },
  { id: 'platforms', href: 'platforms', label: props.english ? 'Platforms' : '平台' },
])

// The Showcase previews the selected state without navigating away.
const activeId = ref('themes')
const DemoTab = defineComponent({
  props: { to: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('button', { type: 'button', onClick: () => { activeId.value = props.to } }, slots.default?.())
  },
})
</script>

<template>
  <VNavTabs :items="items" :active-id="activeId" :link-component="DemoTab" class="nav-tabs-demo" :label="english ? 'Example navigation' : '示例导航'" />
</template>

<style scoped>
.nav-tabs-demo :deep(:where(button)) {
  appearance: none;
  border: 0;
  background: transparent;
  cursor: pointer;
}
</style>
