<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Keep a mounted demo alive: scrolling must not reset its form state or effects.
const host = ref<HTMLElement>()
const ready = ref(false)
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (!('IntersectionObserver' in window)) {
    ready.value = true
    return
  }
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      ready.value = true
      observer?.disconnect()
    }
  }, { rootMargin: '400px 0px' })
  if (host.value) observer.observe(host.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="host" class="deferred-preview">
    <Suspense v-if="ready">
      <slot />
      <template #fallback><div class="deferred-preview-placeholder" role="status" aria-busy="true">…</div></template>
    </Suspense>
    <div v-else class="deferred-preview-placeholder" role="status" aria-busy="true">…</div>
  </div>
</template>

<style scoped>
.deferred-preview { min-inline-size: 0; }
.deferred-preview-placeholder { min-block-size: 136px; display: grid; place-items: center; color: inherit; opacity: .5; }
</style>
