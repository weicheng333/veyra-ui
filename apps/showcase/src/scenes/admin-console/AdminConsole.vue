<template>
  <div class="console">
    <aside class="console-side">
      <div class="console-brand">
        <span class="console-mark" aria-hidden="true" />
        <div>
          <strong>{{ pick(consoleMeta.product, locale) }}</strong>
          <small>{{ pick(consoleMeta.workspace, locale) }}</small>
        </div>
      </div>

      <nav class="console-nav">
        <div v-for="group in navGroups" :key="group.id" class="console-nav-group">
          <span class="console-nav-label">{{ pick(group.label, locale) }}</span>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            class="console-nav-item"
            :class="{ 'is-active': activeNav === item.id }"
            :disabled="item.disabled"
            :aria-current="activeNav === item.id ? 'true' : undefined"
            @click="activeNav = item.id"
          >
            <span>{{ pick(item.label, locale) }}</span>
            <span v-if="item.count" class="console-nav-count">{{ item.count }}</span>
          </button>
        </div>
      </nav>

      <div class="console-user">
        <span class="console-avatar" aria-hidden="true">LC</span>
        <div>
          <strong>{{ pick(consoleMeta.user, locale) }}</strong>
          <small>{{ pick(consoleMeta.userRole, locale) }}</small>
        </div>
      </div>
    </aside>

    <div class="console-main">
      <header class="console-head">
        <div>
          <h2 class="console-title">{{ t('scene.adminTitle') }}</h2>
          <p class="console-sub">{{ pick(consoleMeta.syncedAt, locale) }}</p>
        </div>
        <div class="console-tools">
          <el-select v-model="range" size="small" class="console-range">
            <el-option v-for="(option, i) in rangeOptions" :key="i" :label="pick(option, locale)" :value="i" />
          </el-select>
          <button type="button" class="fg-button fg-control--compact console-primary">
            {{ t('scene.adminAction') }}
          </button>
        </div>
      </header>

      <section class="console-kpis">
        <article v-for="kpi in kpis" :key="kpi.id" class="fg-card kpi">
          <span class="kpi-label">{{ pick(kpi.label, locale) }}</span>
          <strong class="kpi-value">{{ kpi.value }}</strong>
          <span class="kpi-foot">
            <em v-if="kpi.delta" :class="toneClass(kpi.tone)">{{ kpi.delta }}</em>
            <span v-if="kpi.meta">{{ pick(kpi.meta, locale) }}</span>
          </span>
        </article>
      </section>

      <div class="console-body">
        <section class="fg-card pane">
          <div class="pane-head">
            <h3>{{ t('scene.holdingsTitle') }}</h3>
            <button type="button" class="fg-button fg-button--quiet fg-control--compact">
              {{ t('scene.viewAll') }}
            </button>
          </div>

          <el-table :data="holdings" size="small" class="console-table" :border="false">
            <el-table-column :label="t('scene.colAsset')" min-width="188">
              <template #default="{ row }">
                <span class="asset-symbol">{{ row.symbol }}</span>
                <span class="asset-name">{{ pick(row.name, locale) }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="t('scene.colQty')" align="right" min-width="104">
              <template #default="{ row }"><span class="num">{{ row.qty }}</span></template>
            </el-table-column>
            <el-table-column :label="t('scene.colAvg')" align="right" min-width="96">
              <template #default="{ row }"><span class="num">{{ row.avg }}</span></template>
            </el-table-column>
            <el-table-column :label="t('scene.colPrice')" align="right" min-width="96">
              <template #default="{ row }"><span class="num">{{ row.price }}</span></template>
            </el-table-column>
            <el-table-column :label="t('scene.colChange')" align="right" min-width="88">
              <template #default="{ row }">
                <span class="num" :class="toneClass(row.changeTone)">{{ row.change }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="t('scene.colValue')" align="right" min-width="120">
              <template #default="{ row }"><span class="num num-strong">{{ row.value }}</span></template>
            </el-table-column>
            <el-table-column :label="t('scene.colActions')" align="right" width="124">
              <template #default="{ row }">
                <span class="row-actions">
                  <button type="button" class="fg-button fg-button--quiet fg-control--compact" :disabled="row.idle">
                    {{ t('scene.trade') }}
                  </button>
                  <button type="button" class="fg-button fg-button--quiet fg-control--compact" :disabled="row.idle">
                    {{ t('scene.transfer') }}
                  </button>
                </span>
              </template>
            </el-table-column>
          </el-table>
        </section>

        <aside class="console-side-col">
          <section class="fg-card pane">
            <div class="pane-head">
              <h3>{{ t('scene.allocationTitle') }}</h3>
            </div>
            <div class="alloc">
              <div v-for="item in allocations" :key="item.id" class="alloc-row">
                <span class="alloc-label">{{ pick(item.label, locale) }}</span>
                <span class="alloc-track">
                  <span class="alloc-fill" :style="{ width: item.pct + '%', opacity: item.alpha }" />
                </span>
                <span class="alloc-pct num">{{ item.pct.toFixed(1) }}%</span>
              </div>
            </div>
          </section>

          <section class="fg-card pane">
            <div class="pane-head">
              <h3>{{ t('scene.activityTitle') }}</h3>
            </div>
            <ul class="activity">
              <li v-for="item in activities" :key="item.id">
                <span class="fg-dot" :class="dotClass(item.tone)" />
                <span class="activity-text">{{ pick(item.text, locale) }}</span>
                <span class="activity-time">{{ pick(item.time, locale) }}</span>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  activities,
  allocations,
  consoleMeta,
  holdings,
  kpis,
  navGroups,
  rangeOptions,
} from './data.crypto'
import { pick, type Tone } from './types'

const { t, locale } = useI18n()
const activeNav = ref('dashboard')
const range = ref(1)

const toneClass = (tone?: Tone): string =>
  tone === 'up' ? 'tone-up' : tone === 'down' ? 'tone-down' : 'tone-flat'

const dotClass = (tone: Tone): string =>
  tone === 'up' ? 'fg-dot--danger' : tone === 'down' ? 'fg-dot--success' : ''
</script>

<style scoped>
.console {
  display: grid;
  grid-template-columns: 208px minmax(0, 1fr);
  border: 1px solid var(--fg-divider);
  border-radius: var(--fg-radius-panel, 18px);
  overflow: hidden;
  background: var(--fg-canvas);
}
.console-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 12px;
  border-right: 1px solid var(--fg-divider);
}
.console-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 6px;
}
.console-mark {
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 8px;
  background: var(--fg-accent-primary);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28);
}
.console-brand strong {
  display: block;
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--fg-text-primary);
}
.console-brand small {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  color: var(--fg-text-muted);
}
.console-nav {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.console-nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.console-nav-label {
  padding: 0 8px 4px;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--fg-text-muted);
}
.console-nav-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 7px 8px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--fg-text-secondary);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: background 0.18s var(--uds-easing-standard, ease), color 0.18s var(--uds-easing-standard, ease);
}
.console-nav-item:hover:not(:disabled) {
  background: var(--fg-surface-tint-start);
  color: var(--fg-text-primary);
}
.console-nav-item.is-active {
  background: var(--fg-accent-soft);
  color: var(--fg-accent-light-5);
}
.console-nav-item:disabled {
  color: var(--fg-text-muted);
  opacity: 0.5;
  cursor: not-allowed;
}
.console-nav-count {
  font-size: 11px;
  color: var(--fg-text-muted);
  font-variant-numeric: tabular-nums;
}
.console-user {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: auto;
  padding: 10px 8px 2px;
  border-top: 1px solid var(--fg-divider);
}
.console-avatar {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 50%;
  background: var(--fg-fill-light);
  color: var(--fg-text-regular);
  font-size: 11px;
}
.console-user strong {
  display: block;
  font-size: 12.5px;
  color: var(--fg-text-primary);
}
.console-user small {
  display: block;
  margin-top: 1px;
  font-size: 11px;
  color: var(--fg-text-muted);
}
.console-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 16px;
}
.console-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.console-title {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--fg-text-primary);
}
.console-sub {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--fg-text-muted);
}
.console-tools {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.console-range {
  width: 108px;
}
.console-range :deep(.el-select__wrapper) {
  box-shadow: inset 0 1px 0 rgba(0, 0, 0, 0.24), 0 0 0 1px var(--fg-border-strong);
  background: var(--fg-surface-base);
  border-radius: 8px;
}
.console-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
.kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
}
.kpi-label {
  font-size: 11.5px;
  letter-spacing: 0.02em;
  color: var(--fg-text-muted);
}
.kpi-value {
  font-size: 20px;
  font-weight: 500;
  line-height: 1.1;
  color: var(--fg-text-primary);
  font-variant-numeric: tabular-nums;
}
.kpi-foot {
  display: flex;
  align-items: baseline;
  gap: 7px;
  font-size: 11.5px;
  color: var(--fg-text-muted);
}
.kpi-foot em {
  font-style: normal;
  font-variant-numeric: tabular-nums;
}
.console-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 272px;
  gap: 10px;
  align-items: start;
}
.pane {
  overflow: hidden;
}
.pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--fg-divider);
}
.pane-head h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--fg-text-primary);
}
.console-table {
  font-size: 13px;
}
.console-table :deep(.el-table__cell) {
  padding: 6px 0;
}
.console-table :deep(.cell) {
  padding: 0 14px;
  line-height: 1.45;
}
.console-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}
.asset-symbol {
  display: inline-block;
  min-width: 52px;
  font-weight: 500;
  color: var(--fg-text-primary);
}
.asset-name {
  color: var(--fg-text-muted);
  font-size: 12px;
}
.num {
  font-variant-numeric: tabular-nums;
  color: var(--fg-text-regular);
}
.num-strong {
  color: var(--fg-text-primary);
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
.row-actions {
  display: inline-flex;
  gap: 2px;
}
.row-actions .fg-button {
  padding: 0 8px;
}
.console-side-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.alloc {
  display: flex;
  flex-direction: column;
  padding: 8px 14px 12px;
}
.alloc-row {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) 48px;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}
.alloc-label {
  font-size: 12px;
  color: var(--fg-text-secondary);
}
.alloc-track {
  display: block;
  height: 4px;
  border-radius: 2px;
  background: var(--fg-fill-light);
  overflow: hidden;
}
.alloc-fill {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: var(--fg-accent-primary);
}
.alloc-pct {
  font-size: 12px;
  text-align: right;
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
  padding: 7px 14px;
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
@media (max-width: 1180px) {
  .console-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .console-body { grid-template-columns: minmax(0, 1fr); }
  .console-side-col { flex-direction: row; }
  .console-side-col .pane { flex: 1 1 0; }
}
@media (max-width: 860px) {
  .console { grid-template-columns: minmax(0, 1fr); }
  .console-side { flex-direction: row; flex-wrap: wrap; border-right: 0; border-bottom: 1px solid var(--fg-divider); }
  .console-nav { flex-direction: row; flex-wrap: wrap; gap: 10px; }
  .console-user { margin-top: 0; border-top: 0; padding-top: 0; }
  .console-side-col { flex-direction: column; }
}
</style>
