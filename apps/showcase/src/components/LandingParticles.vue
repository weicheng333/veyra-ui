<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import type { ParticleFieldHandle } from '@veyra-ui/effects/particle-field'
const props = defineProps<{ light: boolean }>()
const host = ref<HTMLElement>()
let effect: ParticleFieldHandle | undefined
let disposed = false
onMounted(async () => {
  // Independent chunk: do not hold up the hero text and primary navigation.
  const { attachParticleField } = await import('@veyra-ui/effects/particle-field')
  if (disposed || !host.value) return
  effect = attachParticleField(host.value, {
    // Vue Bits Code panel / Classic: retain the official visual parameters.
    particleCount: 200, particleSpread: 10, speed: 0.1,
    particleColors: ['#ffffff', '#ffffff', '#ffffff'],
    particleBaseSize: 100, sizeRandomness: 1, shape: 'circle',
    glow: 0.5, twinkle: 0.3, depthOfField: 0,
    connections: false, connectionDistance: 110,
    moveParticlesOnHover: true, particleHoverFactor: 1,
    hoverEffect: 'parallax', hoverRadius: 140,
    drift: 'none', driftSpeed: 1, alphaParticles: false,
    disableRotation: false, cameraDistance: 20, variation: 0,
    opacity: 1, clickBurst: true, intro: true,
    lightMode: props.light,
  })
})
watch(() => props.light, lightMode => effect?.updateConfig({ lightMode }))
onBeforeUnmount(() => { disposed = true; effect?.() })
</script>
<template><div ref="host" class="landing-particles" aria-hidden="true" data-lk-off /></template>
<style scoped>
.landing-particles { position: absolute; inset: 0; overflow: hidden; pointer-events: none; border-radius: inherit; }
</style>
