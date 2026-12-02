<template>
  <v-table-v2
    :columns="columns"
    :data="data"
    :width="700"
    :height="400"
    fixed
  />
</template>

<script lang="ts" setup>
import { VButton, VIcon, VTableV2, VTag, VTooltip } from '@veyra-ui/theme-soft-relief'
import { ref, h, Fragment } from 'vue'
import dayjs from 'dayjs'
import { TableV2FixedDir } from 'element-plus'
import { Timer } from '@element-plus/icons-vue'

import type { Column } from 'element-plus'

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
  },
]

const data = ref(Array.from({ length: 200 }).map(dataGenerator))
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.items-center { align-items: center; }
.mr-3 { margin-inline-end: 12px; }
</style>
