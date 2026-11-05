<template>
  <span
    class="goo-indicator"
    :class="{ 'is-switching': switching }"
    aria-hidden="true"
  >
    <svg class="goo-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter :id="filterId" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
    <span class="goo-clip" :style="clipStyle">
      <span class="goo-liquid" :style="liquidStyle">
        <span class="goo-blob" :style="blobStyle"></span>
        <span class="goo-blob goo-blob--tail" :style="blobStyle"></span>
      </span>
    </span>
    <span class="goo-surface dsg-glass" :style="geoStyle"></span>
  </span>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'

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

const filterId = `goo-${useId()}`

const geoStyle = computed(() => ({
  left: `${props.left}px`,
  width: `${props.width}px`,
  height: `${props.height}px`,
}))

const liquidStyle = computed(() => ({ filter: `url(#${filterId})` }))

// The back liquid is inset on every side relative to the glass pill: it reads
// as a smaller layer behind the surface and never peeks past the pill edge.
const blobStyle = computed(() => ({
  left: `${props.left + 2}px`,
  width: `${Math.max(props.width - 4, 0)}px`,
  height: `${Math.max(props.height - 4, 0)}px`,
}))

// The clipping frame matches the inset liquid so the goo filter output cannot
// spill above or below the smoked-glass surface.
const clipStyle = computed(() => ({ height: `${Math.max(props.height - 4, 0)}px` }))
</script>
