<script setup lang="ts">
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import '@veyra-ui/theme-soft-relief/css'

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
  <div data-lk-off :data-theme="embedded ? undefined : theme" :class="{ 'veyra-soft-relief': !embedded }" class="search-demo search-demo--compound search-demo--static">
    <div class="search-demo-surface">
      <form class="hero-search" role="search" @submit.prevent="submitted = query.trim()">
        <Search class="el-icon" aria-hidden="true" />
        <input v-model="query" type="search" :aria-label="label" :placeholder="placeholder" />
        <button type="submit" class="hero-submit">{{ label }}</button>
      </form>
    </div>
    <output v-if="submitted" class="search-result">{{ submitted }}</output>
  </div>
</template>

<style scoped>
.search-demo { inline-size: min(100%, 360px); min-inline-size: 0; background: transparent; }
.search-demo-surface {
  --search-radius: 22px;
  border-radius: var(--search-radius);
  overflow: hidden;
  isolation: isolate;
}
.search-demo .el-icon { inline-size: 18px; block-size: 18px; }
.search-demo .input-search, .search-demo .hero-search {
  box-sizing: border-box;
  border-radius: var(--search-radius);
  clip-path: inset(0 round var(--search-radius));
  min-block-size: 44px;
  inline-size: 100%;
  padding: 3px 12px;
}
.search-demo :is(.input-search, .hero-search) input { min-inline-size: 0; padding-block: 6px; font-size: 14px; }
.search-demo :is(.input-search, .hero-search):has(input:focus-visible) .el-icon { color: var(--accent); }
.search-demo--compound { inline-size: min(100%, 480px); }
.search-demo .hero-search { padding-inline-end: 4px; }
.search-demo .hero-submit { min-block-size: 36px; padding-inline: 14px; font-size: 14px; }
.search-result { display: block; margin-block-start: 8px; overflow-wrap: anywhere; }
.search-demo--static :is(.input-search, .hero-search, .hero-submit)::after { content: none; }
</style>
