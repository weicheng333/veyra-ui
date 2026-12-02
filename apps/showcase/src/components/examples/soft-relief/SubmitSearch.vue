<script setup lang="ts">
import '@veyra-ui/theme-soft-relief/style.css'
import { ref } from 'vue'
import { Search } from '@veyra-ui/theme-soft-relief/icons'
import { VInput, VButton } from '@veyra-ui/theme-soft-relief'

withDefaults(defineProps<{
  embedded?: boolean
  theme?: 'light' | 'dark'
  placeholder?: string
  label?: string
}>(), { theme: 'light', placeholder: 'Search…', label: 'Search' })
const query = ref('')
const submitted = ref('')
</script>

<template>
  <div :data-theme="embedded ? undefined : theme" :class="{ 'veyra-soft-relief': !embedded }" class="search-demo">
    <form role="search" @submit.prevent="submitted = query.trim()">
      <VInput v-model="query" type="search" :aria-label="label" :placeholder="placeholder" :prefix-icon="Search" :caret-glow="true">
        <template #append><VButton native-type="submit" :icon="Search">{{ label }}</VButton></template>
      </VInput>
    </form>
    <output v-if="submitted" aria-live="polite">{{ submitted }}</output>
  </div>
</template>

<style scoped>
.search-demo { inline-size: min(100%, 480px); min-inline-size: 0; }
output { display: block; margin-block-start: 8px; overflow-wrap: anywhere; }
</style>
