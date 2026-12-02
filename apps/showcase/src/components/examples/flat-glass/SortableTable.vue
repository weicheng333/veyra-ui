<script setup lang="ts">
import { computed } from 'vue'
import { VTable, VTableColumn } from '@veyra-ui/theme-flat-glass'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'

const props = withDefaults(defineProps<{ english?: boolean }>(), { english: false })
const copy = (zh: string, en: string) => props.english ? en : zh
const rows = computed(() => [
  { name: copy('家庭中枢', 'Home hub'), type: copy('网关', 'Gateway'), online: true },
  { name: copy('台灯', 'Desk lamp'), type: copy('灯光', 'Light'), online: true },
  { name: copy('空气传感器', 'Air sensor'), type: copy('传感器', 'Sensor'), online: false },
])
</script>

<template>
  <div class="table-demo-scroll" role="region" :aria-label="copy('设备表格，可横向滚动', 'Device table, horizontally scrollable')" tabindex="0">
    <VTable class="table-demo" :data="rows" size="small" border>
      <VTableColumn prop="name" :label="copy('设备', 'Device')" sortable :min-width="180" />
      <VTableColumn prop="type" :label="copy('类型', 'Type')" :min-width="130" />
      <VTableColumn :label="copy('状态', 'Status')" :min-width="120">
        <template #default="{ row }">
          <span :class="{ 'table-demo-online': row.online }">{{ row.online ? copy('在线', 'Online') : copy('待机', 'Standby') }}</span>
        </template>
      </VTableColumn>
    </VTable>
  </div>
</template>

<style scoped>
.table-demo-scroll { inline-size: min(100%, 560px); min-inline-size: 0; max-inline-size: 100%; overflow-x: auto; }
.table-demo { inline-size: 100%; min-inline-size: 430px; }
.table-demo-scroll:focus-visible { outline-offset: -2px; }
.table-demo-online { color: var(--fg-success, var(--el-color-success)); }
</style>
