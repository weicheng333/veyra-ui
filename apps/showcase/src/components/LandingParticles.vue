<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import type { ParticleFieldHandle } from '@veyra-ui/effects/particle-field'
const props = defineProps<{ light: boolean }>()
const host = useTemplateRef<HTMLDivElement>('host')
let effect: ParticleFieldHandle | undefined
let disposed = false
let frame = 0
let idle: number | undefined
let timer: number | undefined

function attachParticles(attachParticleField: typeof import('@veyra-ui/effects/particle-field').attachParticleField) {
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
}

function duringIdle(task: () => void) {
  if (disposed) return
  if (typeof window.requestIdleCallback === 'function') {
    idle = window.requestIdleCallback(() => {
      idle = undefined
      if (!disposed) task()
    })
  } else {
    timer = window.setTimeout(() => {
      timer = undefined
      if (!disposed) task()
    }, 250)
  }
}

async function loadParticles() {
  const module = await import('@veyra-ui/effects/particle-field').catch(() => null)
  // Import completion is not an idle period. Defer synchronous WebGL setup separately.
  if (module) duringIdle(() => attachParticles(module.attachParticleField))
}

function afterPageLoad() {
  // Let the hero paint before requesting its decorative canvas.
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      duringIdle(() => void loadParticles())
    })
  })
}

onMounted(() => {
  if (document.readyState === 'complete') afterPageLoad()
  else window.addEventListener('load', afterPageLoad, { once: true })
})
watch(() => props.light, lightMode => effect?.updateConfig({ lightMode }))
onBeforeUnmount(() => {
  disposed = true
  window.removeEventListener('load', afterPageLoad)
  cancelAnimationFrame(frame)
  if (idle !== undefined) window.cancelIdleCallback(idle)
  if (timer !== undefined) window.clearTimeout(timer)
  effect?.()
})
</script>
<template><div ref="host" class="landing-particles" aria-hidden="true" data-lk-off /></template>
<style scoped>
.landing-particles { position: absolute; inset: 0; overflow: hidden; pointer-events: none; border-radius: inherit; }
</style>
