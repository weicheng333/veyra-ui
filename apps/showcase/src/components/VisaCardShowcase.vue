<template>
  <div ref="frameEl" class="visa-demo-frame" :class="{ 'is-scaled': scale < 1 }" :style="{ '--visa-demo-scale': scale }">
  <div ref="cardEl" class="fg-credit-card" aria-hidden="true">
    <div class="fg-credit-card-top">
      <span class="fg-credit-card-chip fg-metallic-highlight"></span>
      <span class="fg-credit-card-contactless">)))</span>
    </div>
    <div class="fg-credit-card-number">4242 4242 4242 4242</div>
    <div class="fg-credit-card-bottom">
      <div class="fg-credit-card-field"><small>CARD HOLDER</small><strong>ALEX MORGAN</strong></div>
      <div class="fg-credit-card-field"><small>VALID THRU</small><strong>08/29</strong></div>
      <span class="fg-credit-card-brand">VISA</span>
    </div>
  </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import '@veyra-ui/theme-flat-glass/css'

const cardEl = ref<HTMLElement>()
const frameEl = ref<HTMLElement>()
const scale = ref(1)
let observer: ResizeObserver | undefined

onMounted(() => {
  const frame = frameEl.value
  if (!frame) return
  const measure = () => { scale.value = Math.min(1, frame.clientWidth / 360) }
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(frame)
})
onBeforeUnmount(() => observer?.disconnect())
defineExpose({ cardEl })
</script>


<style scoped>
.visa-demo-frame {
  position: relative;
  inline-size: min(100%, 360px);
  aspect-ratio: 85.6 / 53.98;
}
.visa-demo-frame.is-scaled {
  /* Leave room for the shadow while keeping the unscaled box out of page overflow. */
  overflow: clip;
  overflow-clip-margin: 10px;
}
.visa-demo-frame > .fg-credit-card {
  position: absolute;
  inset: 0 auto auto 0;
  width: 360px;
  max-width: none;
  transform: scale(var(--visa-demo-scale, 1));
  transform-origin: left top;
}
</style>
