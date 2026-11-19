<template>
  <svg
    class="nav-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>

<script setup lang="ts">
import type { IconName } from './types'

defineProps<{ name: IconName }>()

const paths: Record<IconName, string> = {
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  bars: 'M5 20V11M11 20V5M17 20v-6M22 20V8',
  list: 'M4 6h16M4 12h16M4 18h10',
  shield: 'M12 3l7 3v5.5c0 4.5-3 7.4-7 8.5-4-1.1-7-4-7-8.5V6z',
  gear: 'M12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM12 3v2M12 19v2M4.6 7.8l1.7 1M17.7 15.2l1.7 1M4.6 16.2l1.7-1M17.7 8.8l1.7-1',
  wallet: 'M4 8h16v11H4zM4 8l2.5-3h11L20 8M16.5 13.5h1.5',
  trend: 'M4 16l4.5-4.5 3 3L19 7',
  swap: 'M5 9h11l-3-3M19 15H8l3 3',
  search: 'M11 4.5a6.5 6.5 0 104.1 11.5L20 20.5',
  bell: 'M6.5 17h11l-1.1-2.1V10a4.4 4.4 0 10-8.8 0v4.9zM10.2 20a1.8 1.8 0 003.6 0',
}
</script>

<style scoped>
.nav-icon {
  width: 16px;
  height: 16px;
  flex: none;
}
</style>
