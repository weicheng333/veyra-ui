<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { VInputNumber } from '@veyra-ui/theme-soft-relief/form-controls'

const props = defineProps<{
  modelValue: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [next: string]
}>()

const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const PRESETS = [
  { id: 'smooth', label: ['柔和缓出', 'Smooth Out'], value: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  { id: 'crisp', label: ['利落减速', 'Crisp Decel'], value: 'cubic-bezier(0.2, 0, 0, 1)' },
  { id: 'elastic', label: ['弹性过冲', 'Elastic'], value: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  { id: 'editorial', label: ['长尾缓出', 'Editorial'], value: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  { id: 'linear', label: ['匀速线性', 'Linear'], value: 'cubic-bezier(0, 0, 1, 1)' },
]

function parseBezier(str: string): [number, number, number, number] {
  const match = /cubic-bezier\(\s*([-0-9.]+)\s*,\s*([-0-9.]+)\s*,\s*([-0-9.]+)\s*,\s*([-0-9.]+)\s*\)/i.exec(str || '')
  if (!match) return [0.22, 1, 0.36, 1]
  return [
    Math.max(0, Math.min(1, Number(match[1]))),
    Math.max(-0.6, Math.min(1.8, Number(match[2]))),
    Math.max(0, Math.min(1, Number(match[3]))),
    Math.max(-0.6, Math.min(1.8, Number(match[4]))),
  ]
}

const coords = computed(() => parseBezier(props.modelValue))

const svgPoints = computed(() => {
  const [x1, y1, x2, y2] = coords.value
  const padX = 14
  const padTop = 20
  const w = 132
  const h = 64
  const mapX = (v: number) => Number((padX + v * w).toFixed(1))
  const mapY = (v: number) => Number((padTop + (1 - v) * h).toFixed(1))
  return {
    sx: mapX(0),
    sy: mapY(0),
    ex: mapX(1),
    ey: mapY(1),
    c1x: mapX(x1),
    c1y: mapY(y1),
    c2x: mapX(x2),
    c2y: mapY(y2),
  }
})

function updateCoord(index: 0 | 1 | 2 | 3, val: unknown) {
  if (props.disabled) return
  const num = Number(val)
  if (Number.isNaN(num)) return
  const next: [number, number, number, number] = [...coords.value] as [number, number, number, number]
  next[index] = index === 0 || index === 2
    ? Math.max(0, Math.min(1, Number(num.toFixed(2))))
    : Math.max(-0.6, Math.min(1.8, Number(num.toFixed(2))))
  emit('update:modelValue', `cubic-bezier(${next[0]}, ${next[1]}, ${next[2]}, ${next[3]})`)
}
</script>

<template>
  <div class="easing-editor" data-easing-editor>
    <div class="easing-presets">
      <button
        v-for="p in PRESETS"
        :key="p.id"
        type="button"
        class="easing-chip"
        :class="{ 'is-active': modelValue.replace(/\s+/g, '') === p.value.replace(/\s+/g, '') }"
        :disabled="disabled"
        :data-easing-preset="p.id"
        @click="emit('update:modelValue', p.value)"
      >
        {{ copy(p.label[0], p.label[1]) }}
      </button>
    </div>

    <div class="easing-body">
      <svg class="easing-svg" viewBox="0 0 160 104" role="img" :aria-label="`Cubic bezier curve ${modelValue}`">
        <rect x="14" y="20" width="132" height="64" rx="4" class="easing-grid-box" />
        <line :x1="svgPoints.sx" :y1="svgPoints.sy" :x2="svgPoints.ex" :y2="svgPoints.ey" class="easing-diag" />
        <line :x1="svgPoints.sx" :y1="svgPoints.sy" :x2="svgPoints.c1x" :y2="svgPoints.c1y" class="easing-handle-line" />
        <line :x1="svgPoints.ex" :y1="svgPoints.ey" :x2="svgPoints.c2x" :y2="svgPoints.c2y" class="easing-handle-line" />
        <path
          :d="`M ${svgPoints.sx} ${svgPoints.sy} C ${svgPoints.c1x} ${svgPoints.c1y}, ${svgPoints.c2x} ${svgPoints.c2y}, ${svgPoints.ex} ${svgPoints.ey}`"
          class="easing-curve"
        />
        <circle :cx="svgPoints.c1x" :cy="svgPoints.c1y" r="3.5" class="easing-dot" />
        <circle :cx="svgPoints.c2x" :cy="svgPoints.c2y" r="3.5" class="easing-dot" />
      </svg>

      <div class="easing-inputs">
        <label>
          <span>x1</span>
          <VInputNumber size="small" :controls="false" :min="0" :max="1" :step="0.02" :precision="2" :disabled="disabled" :model-value="coords[0]" @update:model-value="(v: unknown) => updateCoord(0, v)" />
        </label>
        <label>
          <span>y1</span>
          <VInputNumber size="small" :controls="false" :min="-0.6" :max="1.8" :step="0.04" :precision="2" :disabled="disabled" :model-value="coords[1]" @update:model-value="(v: unknown) => updateCoord(1, v)" />
        </label>
        <label>
          <span>x2</span>
          <VInputNumber size="small" :controls="false" :min="0" :max="1" :step="0.02" :precision="2" :disabled="disabled" :model-value="coords[2]" @update:model-value="(v: unknown) => updateCoord(2, v)" />
        </label>
        <label>
          <span>y2</span>
          <VInputNumber size="small" :controls="false" :min="-0.6" :max="1.8" :step="0.04" :precision="2" :disabled="disabled" :model-value="coords[3]" @update:model-value="(v: unknown) => updateCoord(3, v)" />
        </label>
      </div>
    </div>

    <code class="easing-code">{{ modelValue }}</code>
  </div>
</template>

<style scoped>
.easing-editor {
  grid-column: 1 / -1;
  display: grid;
  gap: 8px;
}
.easing-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.easing-chip {
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid var(--line, var(--site-border, rgba(70, 58, 45, 0.16)));
  background: transparent;
  color: var(--muted, var(--site-muted, #675e56));
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}
.easing-chip.is-active {
  color: var(--fg, var(--site-fg, #3a3531));
  border-color: rgb(var(--glow, 255 158 18));
  background: rgb(var(--glow, 255 158 18) / 0.16);
}
.easing-body {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  gap: 10px;
  align-items: center;
}
.easing-svg {
  width: 160px;
  height: 104px;
  border-radius: 10px;
  background: var(--lk-well, color-mix(in srgb, var(--fg, #3a3531) 6%, transparent));
  border: 1px solid var(--line, var(--site-border, rgba(70, 58, 45, 0.14)));
}
.easing-grid-box {
  fill: none;
  stroke: var(--line, rgba(70, 58, 45, 0.18));
  stroke-width: 1;
}
.easing-diag {
  stroke: var(--line-strong, rgba(70, 58, 45, 0.28));
  stroke-dasharray: 3 3;
  stroke-width: 1;
}
.easing-handle-line {
  stroke: rgb(var(--glow, 255 158 18) / 0.5);
  stroke-width: 1;
}
.easing-curve {
  fill: none;
  stroke: rgb(var(--glow, 255 158 18));
  stroke-width: 2.2;
  stroke-linecap: round;
}
.easing-dot {
  fill: var(--bg, #ffffff);
  stroke: rgb(var(--glow, 255 158 18));
  stroke-width: 1.6;
}
.easing-inputs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.easing-inputs label {
  display: grid;
  gap: 3px;
  font-size: 11px;
  color: var(--muted, var(--site-muted, #675e56));
}
.easing-inputs :deep(.el-input-number--small) {
  width: 100%;
}
.easing-code {
  font-size: 11px;
  color: var(--muted, var(--site-muted, #675e56));
  font-family: var(--mono, 'DM Mono', monospace);
}
@media (max-width: 520px) {
  .easing-body {
    grid-template-columns: 1fr;
  }
}
</style>
