<template>
  <v-table-v2
    :columns="columns"
    :data="data"
    :row-class="rowClass"
    :width="700"
    :height="400"
  />
</template>

<script lang="ts" setup>
import { VButton, VIcon, VTableV2, VTag, VTooltip } from '@veyra-ui/theme-soft-relief'
import { ref, h, Fragment } from 'vue'
import dayjs from 'dayjs'
import { TableV2FixedDir } from 'element-plus'
import { Timer } from '@element-plus/icons-vue'

import type { Column, RowClassNameGetter } from 'element-plus'

let id = 0

const dataGenerator = () => ({
  id: `random-id-${++id}`,
  name: 'Tom',
  date: '2020-10-1',
})

const columns: Column<any>[] = [
  {
    key: 'date',
    title: 'Date',
    dataKey: 'date',
    width: 150,
    fixed: TableV2FixedDir.LEFT,
    cellRenderer: ({ cellData: date }) => (
      h(VTooltip, { content: dayjs(date).format('YYYY/MM/DD') }, () => [h('span', { class: "flex items-center" }, [h(VIcon, { class: "mr-3" }, () => [h(Timer)]), dayjs(date).format('YYYY/MM/DD')])])
    ),
  },
  {
    key: 'name',
    title: 'Name',
    dataKey: 'name',
    width: 150,
    align: 'center',
    cellRenderer: ({ cellData: name }) => h(VTag, null, () => [name]),
  },
  {
    key: 'operations',
    title: 'Operations',
    cellRenderer: () => (
      h(Fragment, null, [h(VButton, { size: "small" }, () => ["Edit"]), h(VButton, { size: "small", type: "danger" }, () => ["Delete"])])
    ),
    width: 150,
    align: 'center',
    flexGrow: 1,
  },
]

const data = ref(Array.from({ length: 200 }).map(dataGenerator))

const rowClass = ({ rowIndex }: Parameters<RowClassNameGetter<any>>[0]) => {
  if (rowIndex % 10 === 5) {
    return 'bg-red-100'
  } else if (rowIndex % 10 === 0) {
    return 'bg-blue-200'
  }
  return ''
}
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.items-center { align-items: center; }
.mr-3 { margin-inline-end: 12px; }
:deep(.bg-red-100) { background-color: color-mix(in srgb, #ef4444 16%, transparent); }
:deep(.bg-blue-200) { background-color: color-mix(in srgb, #3b82f6 18%, transparent); }
</style>
