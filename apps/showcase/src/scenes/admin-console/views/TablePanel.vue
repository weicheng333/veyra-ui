<template>
  <section class="fg-card panel">
    <header class="panel-head">
      <div class="panel-title">
        <h3>{{ title }}</h3>
        <p v-if="lead">{{ lead }}</p>
      </div>
      <button v-if="actionLabel" type="button" class="fg-button fg-control--compact panel-action">
        {{ actionLabel }}
      </button>
    </header>

    <v-table :data="rows" size="small" class="panel-table" border>
      <v-table-column
        v-for="column in columns"
        :key="column.key"
        :label="column.label"
        :align="column.align ?? 'left'"
        :min-width="column.minWidth ?? 110"
      >
        <template #default="{ row }">
          <span v-if="column.key === '__actions'" class="cell-actions">
            <button
              type="button"
              class="fg-button fg-button--quiet fg-control--compact"
              :disabled="row.disabled"
            >
              {{ rowActionLabel }}
            </button>
          </span>
          <span v-else class="cell" :class="toneClass(row.cells[column.key]?.tone)">
            <span class="cell-text">{{ row.cells[column.key]?.text ?? '—' }}</span>
            <span v-if="row.cells[column.key]?.hint" class="cell-hint">
              {{ row.cells[column.key].hint }}
            </span>
            <span v-if="row.cells[column.key]?.bar !== undefined" class="cell-bar">
              <span :style="{ width: row.cells[column.key].bar + '%' }" />
            </span>
          </span>
        </template>
      </v-table-column>
    </v-table>
  </section>
</template>

<script setup lang="ts">
import { VTable, VTableColumn } from '@veyra-ui/theme-flat-glass'
import 'element-plus/es/components/table/style/css'
import type { TableColumn, TableRow, Tone } from '../types'

defineProps<{
  title: string
  lead?: string
  actionLabel?: string
  /** Label for the built-in `__actions` column. */
  rowActionLabel?: string
  columns: TableColumn[]
  rows: TableRow[]
}>()

const toneClass = (tone?: Tone): string =>
  tone === 'up' ? 'tone-up' : tone === 'down' ? 'tone-down' : ''
</script>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.panel-head {
  display: flex;
  align-items: center;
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
.panel-table {
  width: min(100%, 680px);
  margin-inline-start: 14px;
  max-width: calc(100% - 28px);
  margin-block-end: 14px;
  font-size: 13px;
}
.panel-table :deep(.el-table__cell) {
  padding: 7px 0;
}
.panel-table :deep(.cell) {
  padding: 0 14px;
  line-height: 1.45;
}
.cell-actions {
  display: inline-flex;
  justify-content: flex-end;
}
.cell {
  display: flex;
  flex-direction: column;
  gap: 1px;
  color: var(--fg-text-regular);
  font-variant-numeric: tabular-nums;
}
.cell-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cell-hint {
  font-size: 11px;
  color: var(--fg-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cell-bar {
  display: block;
  width: 84px;
  height: 3px;
  margin-top: 4px;
  border-radius: 2px;
  background: var(--fg-fill-light);
  overflow: hidden;
}
.cell-bar > span {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: var(--fg-accent-primary);
}
.tone-up {
  color: var(--fg-status-danger);
}
.tone-down {
  color: var(--fg-status-success);
}
@media (max-width: 760px) {
  .panel-head { flex-wrap: wrap; }
}
</style>
