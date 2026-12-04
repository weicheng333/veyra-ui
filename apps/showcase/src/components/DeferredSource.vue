<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { VButton } from '@veyra-ui/theme-soft-relief/button'
import CodeBlock from './CodeBlock.vue'

const props = defineProps<{ load: () => Promise<string> }>()
const { locale } = useI18n()
const code = ref<string>()
const failed = ref(false)
const copy = (zh: string, en: string) => locale.value === 'zh-CN' ? zh : en

async function loadSource() {
  failed.value = false
  try {
    code.value = await props.load()
  } catch {
    failed.value = true
  }
}

onMounted(loadSource)
</script>

<template>
  <CodeBlock v-if="code !== undefined" :code="code" />
  <div v-else role="status" class="deferred-source-status">
    {{ failed ? copy('源码加载失败', 'Could not load the source') : copy('正在加载源码…', 'Loading source…') }}
    <VButton v-if="failed" size="small" @click="loadSource">{{ copy('重试', 'Retry') }}</VButton>
  </div>
</template>

<style scoped>
.deferred-source-status { min-block-size: 72px; padding: 16px; }
</style>
