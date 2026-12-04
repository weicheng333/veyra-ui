<template>
  <VIcon class="nav-icon" :size="16" aria-hidden="true">
    <component :is="iconMap[name]" />
  </VIcon>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import {
  Bell,
  Grid,
  Histogram,
  List,
  Lock,
  Search,
  Setting,
  Switch,
  TrendCharts,
  Wallet,
} from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-flat-glass/icon'
import type { IconName } from './types'

defineProps<{ name: IconName }>()

const iconMap: Record<IconName, Component> = {
  grid: Grid,
  bars: Histogram,
  list: List,
  shield: Lock,
  gear: Setting,
  wallet: Wallet,
  trend: TrendCharts,
  swap: Switch,
  search: Search,
  bell: Bell,
}
</script>

<style scoped>
.nav-icon {
  width: 16px;
  height: 16px;
  flex: none;
}
</style>
