<script setup lang="ts">
import { computed, ref } from 'vue'
import { VSegmented } from '@veyra-ui/theme-soft-relief'
import 'element-plus/theme-chalk/el-segmented.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/components'

const props = withDefaults(defineProps<{
  embedded?: boolean
  english?: boolean
  theme?: 'light' | 'dark'
}>(), { english: false, theme: 'light' })

const cycle = ref<'monthly' | 'yearly'>('yearly')
const options = computed(() => [
  { label: props.english ? 'Monthly' : '按月订阅', value: 'monthly' },
  { label: props.english ? 'Yearly' : '按年订阅', value: 'yearly' },
])
</script>

<template>
  <div :class="{ 'veyra-soft-relief': !embedded }" :data-theme="embedded ? undefined : theme">
    <VSegmented
      v-model="cycle"
      :options="options"
      :aria-label="english ? 'Billing period' : '订阅周期'"
      class="billing-toggle"
    />
  </div>
</template>
