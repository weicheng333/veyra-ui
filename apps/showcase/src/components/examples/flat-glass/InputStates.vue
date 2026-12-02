<script setup lang="ts">
import { ref, useId } from 'vue'
import { VForm, VFormItem, VInput } from '@veyra-ui/theme-flat-glass'
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'

const props = withDefaults(defineProps<{ english?: boolean }>(), { english: false })
const copy = (zh: string, en: string) => props.english ? en : zh
const id = useId()
const name = ref('??')
const invalid = () => !/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(name.value.trim())
</script>

<template>
  <VForm class="input-demo" label-position="top" @submit.prevent>
    <VFormItem :label="copy('禁用', 'Disabled')">
      <VInput :model-value="copy('默认工作区', 'Default workspace')" disabled />
    </VFormItem>
    <VFormItem :label="copy('工作区名称', 'Workspace name')" :error="invalid() ? copy('请输入有效名称', 'Enter a valid name') : ''">
      <VInput v-model="name" :aria-invalid="invalid()" :aria-describedby="invalid() ? id : undefined" />
      <template #error="{ error }"><span :id="id" class="el-form-item__error">{{ error }}</span></template>
    </VFormItem>
  </VForm>
</template>

<style scoped>
.input-demo {
  display: grid;
  gap: 4px;
  inline-size: min(100%, 400px);
  min-inline-size: 0;
}
.input-demo label { display: grid; gap: 5px; min-inline-size: 0; font-size: 13px; }
.input-demo label > span { color: var(--fg-text-secondary); }
.input-demo :deep(.el-form-item__error) { position: static; }
</style>
