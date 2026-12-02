<script setup lang="ts">
import { ref } from 'vue'
import { Star } from '@element-plus/icons-vue'
import { VButton, VIcon } from '@veyra-ui/theme-soft-relief'
import 'element-plus/theme-chalk/el-button.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/components'

const props = withDefaults(defineProps<{ english?: boolean }>(), { english: false })
const copy = (zh: string, en: string) => (props.english ? en : zh)

const active = ref(true)
const loading = ref(false)

function triggerLoading(): void {
  loading.value = !loading.value
}
</script>

<template>
  <div class="button-demo">
    <div class="button-row" role="group" :aria-label="copy('按钮尺寸与状态', 'Button variants and states')">
      <VButton size="small" :plain="!active" :type="active ? 'primary' : 'default'" :aria-pressed="active" @click="active = !active">
        {{ copy(active ? '筛选已开' : '筛选已关', active ? 'Filter on' : 'Filter off') }}
      </VButton>
      <VButton circle :aria-label="copy('收藏操作', 'Favorite action')">
        <VIcon :size="15" aria-hidden="true"><Star /></VIcon>
      </VButton>
      <VButton plain>{{ copy('朴素按钮', 'Plain') }}</VButton>
      <VButton :loading="loading" @click="triggerLoading">
        {{ loading ? copy('加载中', 'Loading') : copy('点击加载', 'Click to load') }}
      </VButton>
      <VButton disabled>{{ copy('禁用状态', 'Disabled') }}</VButton>
    </div>
  </div>
</template>

<style scoped>
.button-demo {
  display: grid;
  justify-items: center;
  padding: 20px 18px;
}

.button-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.button-row :deep(.el-button + .el-button) {
  margin-left: 0;
}
</style>
