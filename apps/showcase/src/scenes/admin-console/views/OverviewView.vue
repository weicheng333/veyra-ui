<template>
  <div class="overview">
    <section class="kpi-row">
      <article v-for="kpi in kpis" :key="kpi.id" class="fg-card kpi">
        <div class="kpi-top">
          <span class="kpi-label">{{ pick(kpi.label, locale) }}</span>
          <span class="kpi-icon" :class="toneClass(kpi.tone)">
            <NavIcon :name="kpi.icon" />
          </span>
        </div>
        <strong class="kpi-value">{{ kpi.value }}</strong>
        <div class="kpi-foot">
          <em v-if="kpi.delta" :class="toneClass(kpi.tone)">{{ kpi.delta }}</em>
          <span v-if="kpi.meta">{{ pick(kpi.meta, locale) }}</span>
        </div>
        <Sparkline :values="kpi.spark" :class="toneClass(kpi.tone)" />
      </article>
    </section>

    <div class="mid-row">
      <section class="fg-card panel chart-panel">
        <header class="panel-head">
          <div class="panel-title">
            <h3>{{ pick(copy.netWorth, locale) }}</h3>
            <p>{{ pick(copy.netWorthMeta, locale) }}</p>
          </div>
          <span class="chip">+1.47%</span>
        </header>

        <div class="chart-body">
          <svg viewBox="0 0 600 160" class="chart" aria-hidden="true">
            <defs>
              <linearGradient id="nw-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--fg-accent-primary)" stop-opacity="0.26" />
                <stop offset="100%" stop-color="var(--fg-accent-primary)" stop-opacity="0" />
              </linearGradient>
            </defs>
            <line
              v-for="(y, i) in gridLines"
              :key="i"
              :x1="0"
              :x2="600"
              :y1="y"
              :y2="y"
              stroke="var(--fg-divider)"
              stroke-width="1"
              stroke-dasharray="3 4"
              vector-effect="non-scaling-stroke"
            />
            <path :d="chart.area" fill="url(#nw-fill)" />
            <path
              :d="chart.line"
              fill="none"
              stroke="var(--fg-accent-primary)"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />
            <circle
              :cx="chart.last.x"
              :cy="chart.last.y"
              r="4"
              fill="var(--fg-canvas)"
              stroke="var(--fg-accent-primary)"
              stroke-width="2"
              vector-effect="non-scaling-stroke"
            />
          </svg>

          <div class="chart-axis">
            <span v-for="label in axisLabels" :key="label">{{ label }}</span>
          </div>
        </div>
      </section>

      <section class="fg-card panel">
        <header class="panel-head">
          <div class="panel-title"><h3>{{ pick(copy.recent, locale) }}</h3></div>
          <button type="button" class="fg-button fg-button--quiet fg-control--compact">
            {{ pick(copy.viewAll, locale) }}
          </button>
        </header>
        <ul class="activity">
          <li v-for="item in activities" :key="item.id">
            <span class="fg-dot" :class="dotClass(item.tone)" />
            <span class="activity-text">{{ pick(item.text, locale) }}</span>
            <span class="activity-time">{{ pick(item.time, locale) }}</span>
          </li>
        </ul>
      </section>
    </div>

    <div class="bottom-row">
      <section class="fg-card panel">
        <header class="panel-head">
          <div class="panel-title"><h3>{{ pick(copy.allocation, locale) }}</h3></div>
        </header>
        <div class="alloc-body">
          <svg viewBox="0 0 120 120" class="donut" aria-hidden="true">
            <circle cx="60" cy="60" r="46" fill="none" stroke="var(--fg-fill-light)" stroke-width="13" />
            <circle
              v-for="seg in donut"
              :key="seg.id"
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="var(--fg-accent-primary)"
              stroke-width="13"
              :stroke-dasharray="`${seg.len} ${circumference - seg.len}`"
              :stroke-dashoffset="seg.dashOffset"
              :opacity="seg.alpha"
              transform="rotate(-90 60 60)"
              stroke-linecap="butt"
            />
            <text x="60" y="57" text-anchor="middle" class="donut-total">$1.16M</text>
            <text x="60" y="72" text-anchor="middle" class="donut-sub">TOTAL</text>
          </svg>

          <ul class="legend">
            <li v-for="item in allocations" :key="item.id">
              <span class="legend-dot" :style="{ opacity: item.alpha }" />
              <span class="legend-label">{{ pick(item.label, locale) }}</span>
              <span class="legend-pct">{{ item.pct.toFixed(1) }}%</span>
            </li>
          </ul>
        </div>
      </section>

      <section class="fg-card panel">
        <header class="panel-head">
          <div class="panel-title"><h3>{{ pick(copy.topPositions, locale) }}</h3></div>
        </header>
        <ul class="rank">
          <li v-for="row in topPositions" :key="row.id">
            <span class="rank-icon">{{ row.name.slice(0, 1) }}</span>
            <span class="rank-main">
              <strong>{{ row.name }}</strong>
              <small>{{ pick(row.sub, locale) }}</small>
            </span>
            <span class="rank-value">
              <strong>{{ row.value }}</strong>
              <small :class="toneClass(row.tone)">{{ row.delta }}</small>
            </span>
          </li>
        </ul>
      </section>

      <section class="fg-card panel">
        <header class="panel-head">
          <div class="panel-title"><h3>{{ pick(copy.topPairs, locale) }}</h3></div>
        </header>
        <ul class="rank">
          <li v-for="row in topPairs" :key="row.id">
            <span class="rank-icon">{{ row.name.slice(0, 1) }}</span>
            <span class="rank-main">
              <strong>{{ row.name }}</strong>
              <small>{{ pick(row.sub, locale) }}</small>
            </span>
            <span class="rank-value">
              <strong>{{ row.value }}</strong>
              <small :class="toneClass(row.tone)">{{ row.delta }}</small>
            </span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import NavIcon from '../NavIcon.vue'
import Sparkline from '../Sparkline.vue'
import {
  activities,
  allocations,
  copy,
  kpis,
  netWorthSeries,
  topPairs,
  topPositions,
} from '../data.crypto'
import { pick, type Tone } from '../types'

const { locale } = useI18n()

const toneClass = (tone?: Tone): string =>
  tone === 'up' ? 'tone-up' : tone === 'down' ? 'tone-down' : 'tone-flat'

const dotClass = (tone: Tone): string =>
  tone === 'up' ? 'fg-dot--danger' : tone === 'down' ? 'fg-dot--success' : ''

const W = 600
const H = 160
const TOP = 14
const BOTTOM = 12

const chart = computed(() => {
  const values = netWorthSeries.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const xOf = (i: number): number => (i / (values.length - 1)) * W
  const yOf = (v: number): number => H - BOTTOM - ((v - min) / span) * (H - TOP - BOTTOM)
  const points = values.map((v, i) => [xOf(i), yOf(v)] as const)
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = `${line} L${W} ${H - BOTTOM} L0 ${H - BOTTOM} Z`
  return { line, area, last: { x: points[points.length - 1][0], y: points[points.length - 1][1] } }
})

const gridLines = [0, 0.33, 0.66, 1].map((t) => H - BOTTOM - t * (H - TOP - BOTTOM))

const axisLabels = computed(() => {
  const step = Math.max(1, Math.floor(netWorthSeries.length / 4))
  return netWorthSeries.filter((_, i) => i % step === 0 || i === netWorthSeries.length - 1).map((p) => p.label)
})

const circumference = 2 * Math.PI * 46
const donut = computed(() => {
  let acc = 0
  return allocations.map((item) => {
    const len = (item.pct / 100) * circumference
    const seg = { ...item, len, dashOffset: -acc }
    acc += len
    return seg
  })
})
</script>

<style scoped>
.overview {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.kpi-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
.kpi {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px 10px;
}
.kpi-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}
.kpi-label {
  font-size: 11.5px;
  letter-spacing: 0.01em;
  color: var(--fg-text-muted);
}
.kpi-icon {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex: none;
  border-radius: 7px;
  background: var(--fg-fill-light);
  color: var(--fg-text-secondary);
}
.kpi-icon.tone-up {
  background: color-mix(in srgb, var(--fg-status-danger) 14%, transparent);
  color: var(--fg-status-danger);
}
.kpi-icon.tone-down {
  background: color-mix(in srgb, var(--fg-status-success) 14%, transparent);
  color: var(--fg-status-success);
}
.kpi-value {
  font-size: 19px;
  font-weight: 500;
  line-height: 1.15;
  color: var(--fg-text-primary);
  font-variant-numeric: tabular-nums;
}
.kpi-foot {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 11px;
  color: var(--fg-text-muted);
}
.kpi-foot em {
  font-style: normal;
  font-variant-numeric: tabular-nums;
}
.mid-row {
  display: grid;
  grid-template-columns: minmax(0, 1.68fr) minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}
.bottom-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--fg-divider);
}
.panel-title h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--fg-text-primary);
}
.panel-title p {
  margin: 2px 0 0;
  font-size: 11px;
  color: var(--fg-text-muted);
}
.chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--fg-status-danger) 12%, transparent);
  color: var(--fg-status-danger);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.chart-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px 10px;
}
.chart {
  display: block;
  width: 100%;
  height: auto;
}
.chart-axis {
  display: flex;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--fg-text-muted);
  font-variant-numeric: tabular-nums;
}
.activity {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 4px 0 8px;
  list-style: none;
}
.activity li {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
}
.activity-text {
  font-size: 12.5px;
  color: var(--fg-text-regular);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.activity-time {
  font-size: 11px;
  color: var(--fg-text-muted);
  white-space: nowrap;
}
.alloc-body {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  padding: 12px 14px 14px;
}
.donut {
  width: 120px;
  height: 120px;
}
.donut-total {
  fill: var(--fg-text-primary);
  font-size: 15px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.donut-sub {
  fill: var(--fg-text-muted);
  font-size: 8px;
  letter-spacing: 0.12em;
}
.legend {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.legend li {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 7px;
  font-size: 12px;
}
.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: var(--fg-accent-primary);
}
.legend-label {
  color: var(--fg-text-secondary);
}
.legend-pct {
  color: var(--fg-text-muted);
  font-variant-numeric: tabular-nums;
}
.rank {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 4px 0 8px;
  list-style: none;
}
.rank li {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) auto;
  align-items: center;
  gap: 9px;
  padding: 7px 14px;
}
.rank-icon {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: var(--fg-fill-light);
  color: var(--fg-text-secondary);
  font-size: 11px;
}
.rank-main {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.rank-main strong {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--fg-text-primary);
}
.rank-main small {
  font-size: 11px;
  color: var(--fg-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rank-value {
  display: flex;
  flex-direction: column;
  gap: 1px;
  text-align: right;
}
.rank-value strong {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--fg-text-primary);
  font-variant-numeric: tabular-nums;
}
.rank-value small {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.tone-up {
  color: var(--fg-status-danger);
}
.tone-down {
  color: var(--fg-status-success);
}
.tone-flat {
  color: var(--fg-text-muted);
}
@media (max-width: 1440px) {
  .kpi-row { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 1180px) {
  .mid-row { grid-template-columns: minmax(0, 1fr); }
  .bottom-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bottom-row { grid-template-columns: minmax(0, 1fr); }
  .alloc-body { grid-template-columns: 1fr; justify-items: center; }
}
</style>
