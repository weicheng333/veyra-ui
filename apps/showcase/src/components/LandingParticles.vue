<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import type { ParticleFieldHandle } from '@veyra-ui/effects/particle-field'
const props = defineProps<{ light: boolean }>()
const host = useTemplateRef<HTMLDivElement>('host')
let effect: ParticleFieldHandle | undefined
let disposed = false
let frame = 0
let idle: number | undefined

async function startParticles() {
  const module = await import('@veyra-ui/effects/particle-field').catch(() => null)
  if (!module || disposed || !host.value) return
  const { attachParticleField } = module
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
}

onMounted(() => {
  // Allow a paint between mounting the hero and requesting its decorative canvas.
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      if (typeof window.requestIdleCallback === 'function') {
        idle = window.requestIdleCallback(() => void startParticles(), { timeout: 800 })
      } else {
        void startParticles()
      }
    })
  })
})
watch(() => props.light, lightMode => effect?.updateConfig({ lightMode }))
onBeforeUnmount(() => {
  disposed = true
  cancelAnimationFrame(frame)
  if (idle !== undefined) window.cancelIdleCallback(idle)
  effect?.()
})
</script>
<template><div ref="host" class="landing-particles" aria-hidden="true" data-lk-off /></template>
<style scoped>
.landing-particles { position: absolute; inset: 0; overflow: hidden; pointer-events: none; border-radius: inherit; }
</style>
