<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  label: string
  value: number
  max?: number
  unit?: string
  threshold?: number
}>(), {
  max: 100,
  unit: '%',
  threshold: 80,
})

const emit = defineEmits<{
  'update:value': [next: number]
  'threshold-exceeded': [value: number]
}>()

const hostEl = ref<HTMLElement>()
defineExpose({ rootEl: hostEl })

const ratio = computed(() => Math.max(0, Math.min(1, props.value / Math.max(1, props.max))))
const isAlert = computed(() => props.value >= props.threshold)
const arcLength = 226.2
const dashOffset = computed(() => arcLength * (1 - ratio.value))

watch(isAlert, exceeded => {
  if (exceeded) emit('threshold-exceeded', props.value)
})
</script>

<template>
  <article
    ref="hostEl"
    class="fg-telemetry-gauge fg-card"
  >
    <header class="tg-head">
      <strong>{{ label }}</strong>
      <span class="tg-status" :class="{ 'is-alert': isAlert }">
        {{ isAlert ? 'HIGH LOAD' : 'NOMINAL' }}
      </span>
    </header>

    <div class="tg-dial-wrap">
      <svg class="tg-dial" viewBox="0 0 120 120" aria-hidden="true">
        <circle
          class="tg-track"
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke-width="8"
          stroke-linecap="round"
          :stroke-dasharray="`${arcLength} 302`"
          transform="rotate(135 60 60)"
        />
        <circle
          class="tg-fill"
          :class="{ 'is-alert': isAlert }"
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke-width="8"
          stroke-linecap="round"
          :stroke-dasharray="`${arcLength} 302`"
          :stroke-dashoffset="dashOffset"
          transform="rotate(135 60 60)"
        />
      </svg>
      <div class="tg-readout">
        <slot :value="value" :ratio="ratio">
          <span class="tg-num">{{ value }}</span>
          <small class="tg-unit">{{ unit }}</small>
        </slot>
      </div>
    </div>

    <footer class="tg-foot">
      <slot name="footer">
        <span class="fg-text-muted">Threshold {{ threshold }}{{ unit }}</span>
      </slot>
    </footer>
  </article>
</template>

<style scoped>
.fg-telemetry-gauge {
  width: min(296px, 100%);
  padding: 18px 20px;
  display: grid;
  gap: 12px;
}
.tg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.tg-head strong {
  font-size: 14px;
  color: var(--fg-text-primary);
}
.tg-status {
  font-family: 'DM Mono', monospace;
  font-size: 10.5px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--fg-divider);
  color: var(--fg-text-secondary);
}
.tg-status.is-alert {
  color: var(--fg-accent-light-5, #fab18a);
  border-color: rgba(245, 106, 28, 0.45);
  background: rgba(245, 106, 28, 0.12);
}
.tg-dial-wrap {
  position: relative;
  width: 148px;
  height: 136px;
  margin: 0 auto;
  display: grid;
  place-items: center;
}
.tg-dial {
  width: 100%;
  height: 100%;
}
.tg-track {
  stroke: rgba(255, 255, 255, 0.08);
}
.tg-fill {
  stroke: var(--fg-accent-primary, #f56a1c);
  transition: stroke-dashoffset 220ms cubic-bezier(0.22, 1, 0.36, 1), stroke 180ms ease;
}
.tg-fill.is-alert {
  stroke: #ff7a45;
}
.tg-readout {
  position: absolute;
  display: flex;
  align-items: baseline;
  gap: 3px;
}
.tg-num {
  font-family: 'DM Mono', monospace;
  font-size: 28px;
  font-weight: 600;
  color: var(--fg-text-primary);
}
.tg-unit {
  font-size: 12px;
  color: var(--fg-text-secondary);
}
.tg-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  padding-top: 8px;
  border-top: 1px solid var(--fg-divider);
}
@media (prefers-reduced-motion: reduce) {
  .tg-fill { transition: none; }
}
</style>
