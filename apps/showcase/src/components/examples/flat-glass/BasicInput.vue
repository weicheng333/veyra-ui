<script setup lang="ts">
import { ref } from 'vue'
import { VInput } from '@veyra-ui/theme-flat-glass'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'

const props = withDefaults(defineProps<{ english?: boolean }>(), { english: false })
const copy = (zh: string, en: string) => props.english ? en : zh
const name = ref('')
const description = ref('')
</script>

<template>
  <div class="input-demo">
    <label>
      <span>{{ copy('工作区名称', 'Workspace name') }}</span>
      <VInput v-model="name" :placeholder="copy('输入名称', 'Enter a name')" />
    </label>
    <label>
      <span>{{ copy('描述', 'Description') }}</span>
      <VInput v-model="description" type="textarea" :rows="2" :placeholder="copy('输入描述', 'Enter a description')" />
    </label>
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
