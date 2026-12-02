<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { mountGooIndicator } from '@veyra-ui/effects/goo-indicator'
import '@veyra-ui/effects/goo-indicator.css'
import { THEME_CAPABILITY_PRESETS } from '@veyra-ui/theme-flat-glass/capabilities'

// Thin Vue adapter: the indicator itself is the shared capability
// `interaction-motion.micro.goo-indicator`, configured by the Flat Glass theme preset.
const props = withDefaults(
  defineProps<{
    left?: number
    width?: number
    height?: number
    switching?: boolean
  }>(),
  {
    left: 0,
    width: 0,
    height: 32,
    switching: false,
  },
)

const root = ref<HTMLElement>()
let handle: ReturnType<typeof mountGooIndicator> | undefined
const preset = () => THEME_CAPABILITY_PRESETS['interaction-motion.micro.goo-indicator'] ?? {}

onMounted(() => {
  if (!root.value) return
  handle = mountGooIndicator(root.value, { ...preset(), height: props.height })
  handle.setGeometry({ left: props.left, width: props.width })
  handle.setSwitching(props.switching)
})

watch(() => [props.left, props.width], () => handle?.setGeometry({ left: props.left, width: props.width }))
watch(() => props.switching, on => handle?.setSwitching(on))
watch(() => props.height, height => handle?.updateConfig?.({ height }))
onBeforeUnmount(() => handle?.())
</script>

<template>
  <span ref="root" />
</template>
