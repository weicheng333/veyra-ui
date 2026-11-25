<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

defineProps<{ appearanceClass: string }>()
const { locale } = useI18n()
const count = ref(0)
</script>

<template>
  <div class="fg-row">
    <button type="button" class="fg-button fg-control--compact" :class="appearanceClass" @click="count++">
      {{ locale === 'zh-CN' ? '独立操作' : 'Standalone action' }}
    </button>
    <output aria-live="polite">{{ locale === 'zh-CN' ? '点击次数' : 'Clicks' }} {{ count }}</output>
  </div>
</template>
