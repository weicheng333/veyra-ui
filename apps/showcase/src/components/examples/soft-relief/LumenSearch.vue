<script setup lang="ts">
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/el-input.css'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-icon.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/components'
import 'element-plus/theme-chalk/el-switch.css'
import { ref } from 'vue'
import { Search } from '@veyra-ui/theme-soft-relief/icons'
import { VInput } from '@veyra-ui/theme-soft-relief/input'
import { VSwitch } from '@veyra-ui/theme-soft-relief/form-controls'

withDefaults(defineProps<{
  embedded?: boolean
  english?: boolean
  theme?: 'light' | 'dark'
  placeholder?: string
  label?: string
}>(), { english: false, theme: 'light', placeholder: 'Search…', label: 'Search' })

const query = ref('')
const caretGlow = ref(true)
</script>

<template>
  <div :data-theme="embedded ? undefined : theme" :class="{ 'veyra-soft-relief': !embedded }" class="search-demo">
    <VInput
      v-model="query"
      type="search"
      :caret-glow="caretGlow"
      :prefix-icon="Search"
      :aria-label="label"
      :placeholder="placeholder"
      clearable
    />
    <div class="caret-glow-control">
      <VSwitch
        v-model="caretGlow"
        size="small"
        :aria-label="english ? 'Caret tracking glow' : '焦点追光'"
      />
      <span class="caret-glow-label">
        {{ english ? 'Caret glow' : '焦点追光' }} · <code>:caret-glow="{{ caretGlow }}"</code>
      </span>
    </div>
  </div>
</template>

<style scoped>
.search-demo { display: grid; gap: 12px; inline-size: min(100%, 360px); min-inline-size: 0; background: transparent; }
.search-demo :deep(.el-input__wrapper) { min-block-size: 44px; padding-inline: 12px; }
.caret-glow-control { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
.caret-glow-label { display: inline-flex; align-items: center; gap: 6px; }
.caret-glow-label code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }
</style>
