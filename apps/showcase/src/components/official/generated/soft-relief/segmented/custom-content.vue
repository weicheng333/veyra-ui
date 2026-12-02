<template>
  <div>
    <v-segmented v-model="value" :options="options">
      <template #default="scope">
        <div class="flex flex-col items-center gap-2 p-2">
          <v-icon size="20">
            <component :is="scope.item.icon" />
          </v-icon>
          <div>{{ scope.item.label }}</div>
        </div>
      </template>
    </v-segmented>
  </div>
</template>

<script lang="ts" setup>
import { VIcon, VSegmented } from '@veyra-ui/theme-soft-relief'
import { ref } from 'vue'
import {
  Apple,
  Cherry,
  Grape,
  Orange,
  Pear,
  Watermelon,
} from '@element-plus/icons-vue'

const value = ref('Apple')

const options = [
  {
    label: 'Apple',
    value: 'Apple',
    icon: Apple,
  },
  {
    label: 'Cherry',
    value: 'Cherry',
    icon: Cherry,
  },
  {
    label: 'Grape',
    value: 'Grape',
    icon: Grape,
  },
  {
    label: 'Orange',
    value: 'Orange',
    icon: Orange,
  },
  {
    label: 'Pear',
    value: 'Pear',
    icon: Pear,
  },
  {
    label: 'Watermelon',
    value: 'Watermelon',
    icon: Watermelon,
  },
]
</script>

<style scoped>
.flex { display: flex; flex-wrap: wrap; align-items: center; }
.flex-col { flex-direction: column; align-items: stretch; }
.items-center { align-items: center; }
.gap-2 { gap: 8px; }
.p-2 { padding: 8px; }
</style>
