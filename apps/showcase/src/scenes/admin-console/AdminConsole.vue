<template>
  <div class="console">
    <aside class="side">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true" />
        <div class="brand-copy">
          <strong>{{ pick(copy.product, locale) }}</strong>
          <small>{{ pick(copy.workspace, locale) }}</small>
        </div>
      </div>

      <nav class="nav">
        <div v-for="group in navGroups" :key="group.id" class="nav-group">
          <span class="nav-label">{{ pick(group.label, locale) }}</span>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            class="nav-item"
            :class="{ 'is-active': view === item.id }"
            :aria-current="view === item.id ? 'page' : undefined"
            @click="view = item.id"
          >
            <NavIcon :name="item.icon" />
            <span class="nav-text">{{ pick(item.label, locale) }}</span>
            <span v-if="item.count" class="nav-count">{{ item.count }}</span>
          </button>
        </div>
      </nav>

      <div class="promo fg-card">
        <strong>{{ pick(copy.promoTitle, locale) }}</strong>
        <p>{{ pick(copy.promoBody, locale) }}</p>
        <button type="button" class="fg-button fg-control--compact promo-action">
          {{ pick(copy.promoAction, locale) }}
        </button>
      </div>

      <div class="side-foot">
        <button type="button" class="side-link">{{ pick(copy.help, locale) }}</button>
        <button type="button" class="side-link">{{ pick(copy.logout, locale) }}</button>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="greet">
          <h1>{{ pick(copy.greeting, locale) }}</h1>
          <p>{{ pick(copy.greetingSub, locale) }}</p>
        </div>
        <div class="top-actions">
          <label class="search">
            <NavIcon name="search" class="search-icon" />
            <input class="fg-input" type="search" :placeholder="pick(copy.searchPlaceholder, locale)" />
          </label>
          <button type="button" class="icon-btn" aria-label="notifications">
            <NavIcon name="bell" />
          </button>
          <div class="user">
            <span class="avatar" aria-hidden="true">LC</span>
            <span class="user-copy">
              <strong>{{ pick(copy.user, locale) }}</strong>
              <small>{{ pick(copy.userRole, locale) }}</small>
            </span>
          </div>
        </div>
      </header>

      <div v-if="view === 'overview'" class="range-row">
        <span class="range-chip">{{ pick(copy.range, locale) }}</span>
      </div>

      <OverviewView v-if="view === 'overview'" />
      <TablePanel v-else-if="tableConfig" v-bind="tableConfig" />

      <section v-else class="fg-card empty">
        <h3>{{ pick(copy.settingsTitle, locale) }}</h3>
        <p>{{ pick(copy.settingsEmpty, locale) }}</p>
        <p class="empty-note">{{ pick(copy.settingsEmptyBody, locale) }}</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import NavIcon from './NavIcon.vue'
import OverviewView from './views/OverviewView.vue'
const TablePanel = defineAsyncComponent(() => import('./views/TablePanel.vue'))
import { copy, holdings, limits, navGroups, orders } from './data.crypto'
import { pick, type TableColumn, type TableRow, type ViewId } from './types'

const { locale } = useI18n()
const view = ref<ViewId>('overview')

const t2 = (zh: string, en: string): string => (locale.value.toLowerCase().startsWith('zh') ? zh : en)

interface PanelConfig {
  title: string
  lead?: string
  rowActionLabel?: string
  columns: TableColumn[]
  rows: TableRow[]
}

const tableConfig = computed<PanelConfig | null>(() => {
  const loc = locale.value

  if (view.value === 'positions') {
    const columns: TableColumn[] = [
      { key: 'asset', label: t2('资产', 'Asset'), minWidth: 190 },
      { key: 'qty', label: t2('数量', 'Quantity'), align: 'right', minWidth: 118 },
      { key: 'avg', label: t2('均价', 'Avg. cost'), align: 'right', minWidth: 104 },
      { key: 'price', label: t2('现价', 'Price'), align: 'right', minWidth: 104 },
      { key: 'change', label: '24h', align: 'right', minWidth: 90 },
      { key: 'value', label: t2('市值 (USD)', 'Value (USD)'), align: 'right', minWidth: 128 },
      { key: '__actions', label: t2('操作', 'Actions'), align: 'right', minWidth: 92 },
    ]
    return {
      title: pick(copy.positionsTitle, loc),
      lead: pick(copy.positionsLead, loc),
      rowActionLabel: t2('交易', 'Trade'),
      columns,
      rows: holdings.map((h) => ({
        id: h.id,
        disabled: h.idle,
        cells: {
          asset: { text: h.symbol, hint: pick(h.name, loc) },
          qty: { text: h.qty },
          avg: { text: h.avg },
          price: { text: h.price },
          change: { text: h.change, tone: h.changeTone },
          value: { text: h.value },
        },
      })),
    }
  }

  if (view.value === 'orders') {
    const columns: TableColumn[] = [
      { key: 'pair', label: t2('交易对', 'Pair'), minWidth: 128 },
      { key: 'side', label: t2('方向', 'Side'), minWidth: 84 },
      { key: 'price', label: t2('委托价', 'Price'), align: 'right', minWidth: 110 },
      { key: 'qty', label: t2('成交 / 委托', 'Filled / Qty'), align: 'right', minWidth: 150 },
      { key: 'filled', label: t2('进度', 'Progress'), align: 'right', minWidth: 96 },
      { key: 'time', label: t2('时间', 'Time'), align: 'right', minWidth: 104 },
    ]
    return {
      title: pick(copy.ordersTitle, loc),
      lead: pick(copy.ordersLead, loc),
      columns,
      rows: orders.map((o) => ({
        id: o.id,
        cells: {
          pair: { text: o.pair },
          side: { text: pick(o.side, loc), tone: o.sideTone },
          price: { text: o.price },
          qty: { text: o.qty },
          filled: { text: o.filled },
          time: { text: pick(o.time, loc) },
        },
      })),
    }
  }

  const columns: TableColumn[] = [
    { key: 'scope', label: t2('限额项', 'Limit'), minWidth: 170 },
    { key: 'limit', label: t2('上限', 'Cap'), align: 'right', minWidth: 130 },
    { key: 'used', label: t2('已用', 'Used'), align: 'right', minWidth: 130 },
    { key: 'usage', label: t2('占用率', 'Usage'), align: 'right', minWidth: 128 },
    { key: 'state', label: t2('状态', 'State'), align: 'right', minWidth: 110 },
  ]
  return {
    title: pick(copy.riskTitle, loc),
    lead: pick(copy.riskLead, loc),
    columns,
    rows: limits.map((l) => ({
      id: l.id,
      cells: {
        scope: { text: pick(l.scope, loc) },
        limit: { text: l.limit },
        used: { text: l.used },
        usage: { text: `${l.usage}%`, bar: l.usage },
        state: { text: pick(l.state, loc), tone: l.stateTone },
      },
    })),
  }
})
</script>

<style scoped>
.console {
  display: grid;
  grid-template-columns: 216px minmax(0, 1fr);
  min-height: calc(100vh - 76px);
  border-top: 1px solid var(--fg-divider);
  background: var(--fg-canvas);
}
.side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 12px 12px;
  border-right: 1px solid var(--fg-divider);
  background: var(--fg-surface-tint-start);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 6px 6px;
}
.brand-mark {
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 8px;
  background: var(--fg-accent-primary);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
}
.brand-copy strong {
  display: block;
  font-size: 12.5px;
  letter-spacing: 0.08em;
  color: var(--fg-text-primary);
}
.brand-copy small {
  display: block;
  margin-top: 2px;
  font-size: 10.5px;
  color: var(--fg-text-muted);
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav-label {
  padding: 0 8px 4px;
  font-size: 10.5px;
  letter-spacing: 0.09em;
  color: var(--fg-text-muted);
}
.nav-item {
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr) auto;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 7px 9px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--fg-text-secondary);
  font: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition: background 0.18s var(--uds-easing-standard, ease), color 0.18s var(--uds-easing-standard, ease);
}
.nav-item:hover {
  background: var(--fg-surface-tint-start);
  color: var(--fg-text-primary);
}
.nav-item.is-active {
  background: var(--fg-accent-soft);
  color: var(--fg-accent-light-5);
}
.nav-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nav-count {
  font-size: 10.5px;
  color: var(--fg-text-muted);
  font-variant-numeric: tabular-nums;
}
.promo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: auto;
  padding: 11px 12px 12px;
}
.promo strong {
  font-size: 12px;
  font-weight: 500;
  color: var(--fg-text-primary);
}
.promo p {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
  color: var(--fg-text-muted);
}
.promo-action {
  justify-content: center;
  width: 100%;
  margin-top: 2px;
}
.side-foot {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.side-link {
  padding: 6px 9px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--fg-text-muted);
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.side-link:hover {
  color: var(--fg-text-primary);
  background: var(--fg-surface-tint-start);
}
.main {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 14px 18px 22px;
}
.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.greet h1 {
  margin: 0;
  font-size: 17px;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--fg-text-primary);
}
.greet p {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--fg-text-muted);
}
.top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.search {
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 10px;
  width: 14px;
  height: 14px;
  color: var(--fg-text-muted);
  pointer-events: none;
}
.search .fg-input {
  width: 236px;
  padding-left: 30px;
  font-size: 12.5px;
}
.icon-btn {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border: 1px solid var(--fg-divider);
  border-radius: 9px;
  background: none;
  color: var(--fg-text-secondary);
  cursor: pointer;
}
.icon-btn:hover {
  color: var(--fg-text-primary);
  border-color: var(--fg-surface-border);
}
.user {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 4px;
}
.avatar {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
  background: var(--fg-fill-light);
  color: var(--fg-text-regular);
  font-size: 11px;
}
.user-copy strong {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--fg-text-primary);
}
.user-copy small {
  display: block;
  font-size: 10.5px;
  color: var(--fg-text-muted);
}
.range-row {
  display: flex;
  justify-content: flex-end;
}
.range-chip {
  padding: 3px 10px;
  border: 1px solid var(--fg-divider);
  border-radius: 999px;
  font-size: 11.5px;
  color: var(--fg-text-secondary);
}
.empty {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
}
.empty h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  color: var(--fg-text-primary);
}
.empty p {
  margin: 0;
  font-size: 12.5px;
  color: var(--fg-text-secondary);
}
.empty-note {
  color: var(--fg-text-muted) !important;
}
@media (max-width: 1180px) {
  .console { grid-template-columns: 196px minmax(0, 1fr); }
  .search .fg-input { width: 180px; }
}
@media (max-width: 900px) {
  .console { grid-template-columns: minmax(0, 1fr); }
  .side {
    flex-direction: row;
    align-items: center;
    gap: 12px;
    overflow-x: auto;
    border-right: 0;
    border-bottom: 1px solid var(--fg-divider);
  }
  .promo,
  .side-foot {
    display: none;
  }
  .nav {
    flex-direction: row;
    gap: 12px;
  }
  .nav-label {
    display: none;
  }
  .main { padding: 12px 14px 18px; }
  .search { display: none; }
}
</style>
