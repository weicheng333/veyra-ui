<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass'
import { attachEdgeSnapDrag } from '@veyra-ui/effects/edge-snap-drag'
import '@veyra-ui/effects/edge-snap-drag.css'

defineProps<{
  to: RouteLocationRaw
  label: string
  variant: 'flat-glass' | 'soft-relief'
}>()

const control = ref<HTMLElement>()
let handle: ReturnType<typeof attachEdgeSnapDrag> | undefined
let resize: ResizeObserver | undefined
let start: { id: number; x: number; y: number } | undefined
let moved = false

function begin(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  start = { id: event.pointerId, x: event.clientX, y: event.clientY }
  moved = false
}

function track(event: PointerEvent) {
  if (start?.id !== event.pointerId) return
  if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5) moved = true
}

onMounted(() => {
  if (!control.value) return
  handle = attachEdgeSnapDrag(control.value)
  const dock = () => {
    handle?.reset?.()
    handle?.pulse?.()
  }
  dock()
  resize = new ResizeObserver(dock)
  if (control.value.parentElement) resize.observe(control.value.parentElement)
  resize.observe(control.value)
})

onBeforeUnmount(() => {
  resize?.disconnect()
  handle?.()
})
</script>

<template>
  <div class="template-return-area">
    <RouterLink :to="to" custom v-slot="{ href, navigate }">
      <a
        ref="control"
        :href="href"
        draggable="false"
        class="template-return-link"
        :class="variant === 'flat-glass' ? 'fg-button' : 'is-soft-relief'"
        @pointerdown="begin"
        @pointermove="track"
        @pointerup="track"
        @click="moved && $event.detail > 0 ? $event.preventDefault() : navigate($event)"
      >
        <VIcon aria-hidden="true"><ArrowLeft /></VIcon>
        <span>{{ label }}</span>
      </a>
    </RouterLink>
  </div>
</template>

<style scoped>
.template-return-area {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  pointer-events: none;
}
.template-return-link {
  pointer-events: auto;
  max-width: calc(100% - 24px);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 42px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 999px;
  text-decoration: none;

}
.template-return-link.is-soft-relief {
  background: var(--site-surface, #ece9e5);
  color: var(--site-fg, #3a3531);
  border: 1px solid var(--site-border, #c9c3ba);
  box-shadow: 0 4px 18px rgb(0 0 0 / 18%);
}
</style>
