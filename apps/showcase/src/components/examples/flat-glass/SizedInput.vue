<script setup lang="ts">
import { ref } from 'vue'
import { VInput } from '@veyra-ui/theme-flat-glass'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'

const props = withDefaults(defineProps<{ english?: boolean }>(), { english: false })
const copy = (zh: string, en: string) => props.english ? en : zh
const small = ref('')
const large = ref('')
</script>

<template>
  <div class="input-demo">
    <label><span>{{ copy('小号', 'Small') }}</span><VInput v-model="small" size="small" /></label>
    <label><span>{{ copy('大号', 'Large') }}</span><VInput v-model="large" size="large" /></label>
  </div>
</template>

<style scoped>
.input-demo {
  display: grid;
  gap: 12px;
  inline-size: min(100%, 400px);
  min-inline-size: 0;
}
.input-demo label { display: grid; gap: 5px; min-inline-size: 0; font-size: 13px; }
.input-demo label > span { color: var(--fg-text-secondary); }
</style>
