<script setup lang="ts">
import { ref } from 'vue'
import { VButton } from '@veyra-ui/theme-soft-relief'
import 'element-plus/theme-chalk/el-button.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/components'

const props = withDefaults(defineProps<{ english?: boolean }>(), { english: false })
const copy = (zh: string, en: string) => (props.english ? en : zh)

const clicks = ref(0)
</script>

<template>
  <div class="button-demo">
    <div class="button-row" role="group" :aria-label="copy('主操作与常规按钮', 'Primary and default actions')">
      <VButton type="primary" @click="clicks += 1">
        {{ copy('主操作', 'Primary action') }}
      </VButton>
      <VButton>{{ copy('常规操作', 'Default action') }}</VButton>
    </div>
    <span class="button-feedback" aria-live="polite">
      {{ copy(`主操作点击 ${clicks} 次`, `Primary clicks: ${clicks}`) }}
    </span>
  </div>
</template>

<style scoped>
.button-demo {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 20px 18px;
}

.button-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.button-row :deep(.el-button + .el-button) {
  margin-left: 0;
}

.button-feedback {
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
</style>
